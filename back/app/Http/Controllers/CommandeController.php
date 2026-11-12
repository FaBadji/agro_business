<?php

namespace App\Http\Controllers;

use App\Models\Commande;
use App\Models\Notification;
use App\Models\Panier;
use App\Models\Produit;
use App\Services\SmsService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CommandeController extends Controller
{
    // Client : passer une commande depuis le panier
    public function store(Request $request, SmsService $sms)
    {
        $commandes = DB::transaction(function () use ($request) {
            $panier = Panier::where('user_id', $request->user()->id)
                ->lockForUpdate()
                ->first();

            if (!$panier) {
                throw ValidationException::withMessages(['panier' => 'Votre panier est vide.']);
            }

            $lignesPanier = DB::table('panier_produit')
                ->where('panier_id', $panier->id)
                ->get();

            if ($lignesPanier->isEmpty()) {
                throw ValidationException::withMessages(['panier' => 'Votre panier est vide.']);
            }

            $produits = Produit::whereIn('id', $lignesPanier->pluck('produit_id'))
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            foreach ($lignesPanier as $ligne) {
                $produit = $produits->get($ligne->produit_id);
                if (!$produit || $produit->quantite < $ligne->quantite) {
                    throw ValidationException::withMessages([
                        'panier' => 'Le stock de ' . ($produit->nom ?? 'un produit') . ' est insuffisant.',
                    ]);
                }
                if ($produit->statut !== 'mure') {
                    throw ValidationException::withMessages([
                        'panier' => $produit->nom . ' n’est pas encore disponible à la vente.',
                    ]);
                }
            }

            $commandes = [];
            foreach ($lignesPanier->groupBy(fn ($ligne) => $produits->get($ligne->produit_id)->user_id) as $agriculteurId => $lignes) {
                $totalProduits = 0;
                $lignesCommande = [];

                foreach ($lignes as $ligne) {
                    $produit = $produits->get($ligne->produit_id);
                    $totalProduits += (float) $produit->prix * $ligne->quantite;
                    $lignesCommande[$produit->id] = [
                        'quantite' => $ligne->quantite,
                        'prix_unitaire' => $produit->prix,
                    ];
                }

                $commande = Commande::create([
                    'client_id' => $request->user()->id,
                    'total' => $totalProduits + 500,
                    'statut' => 'en_attente',
                ]);
                $commande->produits()->attach($lignesCommande);

                foreach ($lignes as $ligne) {
                    $produits->get($ligne->produit_id)->decrement('quantite', $ligne->quantite);
                }

                Notification::create([
                    'user_id' => $agriculteurId,
                    'titre' => 'Nouvelle commande reçue',
                    'message' => 'La commande n°' . $commande->id . ' vient d’être passée.',
                    'type' => 'commande',
                ]);

                Notification::create([
                    'user_id' => $request->user()->id,
                    'titre' => 'Commande passée',
                    'message' => 'Votre commande n°' . $commande->id . ' a bien été passée et attend la réponse de l’agriculteur.',
                    'type' => 'commande',
                ]);

                $commandes[] = $commande->load(['produits.categorie', 'produits.agriculteur']);
            }

            DB::table('panier_produit')->where('panier_id', $panier->id)->delete();

            return $commandes;
        });

        foreach ($commandes as $commande) {
            $sms->send(
                $request->user()->telephone,
                'Votre commande n°' . $commande->id . ' a bien été passée. Vous serez informé de la réponse de l’agriculteur.'
            );
        }

        return response()->json(['commandes' => $commandes], 201);
    }

    // Client : mes commandes
    public function mesCommandes(Request $request)
    {
        return response()->json(
            Commande::with('produits')
                ->where('client_id', $request->user()->id)
                ->latest()
                ->get()
        );
    }

    // Agriculteur : commandes reçues
    public function commandesRecues(Request $request)
    {
        $agriculteurId = $request->user()->id;
        $commandes = Commande::with([
            'produits' => fn ($query) => $query->where('user_id', $agriculteurId),
            'client.role',
        ])
            ->whereHas('produits', fn ($query) => $query->where('user_id', $agriculteurId))
            ->latest()
            ->get();

        return response()->json($commandes);
    }

    // Agriculteur : accepter ou refuser
    public function updateStatut(Request $request, Commande $commande, SmsService $sms)
    {
        $data = $request->validate([
            'statut' => 'required|in:acceptee,refusee,livree',
        ]);

        $commande = DB::transaction(function () use ($request, $commande, $data) {
            $commande = Commande::whereKey($commande->id)
                ->whereHas('produits', fn ($query) => $query->where('user_id', $request->user()->id))
                ->with('produits')
                ->lockForUpdate()
                ->firstOrFail();

            $transitionAutorisee = ($commande->statut === 'en_attente' && in_array($data['statut'], ['acceptee', 'refusee'], true))
                || ($commande->statut === 'acceptee' && $data['statut'] === 'livree');
            if (!$transitionAutorisee) {
                throw ValidationException::withMessages(['statut' => 'Cette commande ne peut plus changer vers ce statut.']);
            }

            if ($data['statut'] === 'refusee') {
                foreach ($commande->produits as $produit) {
                    $produit->increment('quantite', $produit->pivot->quantite);
                }
            }

            $commande->update($data);

            Notification::create([
                'user_id' => $commande->client_id,
                'titre' => match ($data['statut']) {
                    'acceptee' => 'Commande acceptée',
                    'refusee' => 'Commande refusée',
                    default => 'Commande livrée',
                },
                'message' => match ($data['statut']) {
                    'acceptee' => 'L’agriculteur a accepté votre commande n°' . $commande->id . '.',
                    'refusee' => 'L’agriculteur a refusé votre commande n°' . $commande->id . '.',
                    default => 'L’agriculteur a indiqué que la commande n°' . $commande->id . ' est livrée.',
                },
                'type' => 'commande',
            ]);

            return $commande;
        });

        $messageSms = match ($commande->statut) {
            'acceptee' => 'Bonne nouvelle : votre commande n°' . $commande->id . ' a été acceptée par l’agriculteur.',
            'refusee' => 'Votre commande n°' . $commande->id . ' a été refusée par l’agriculteur.',
            default => 'L’agriculteur a indiqué que votre commande n°' . $commande->id . ' a été livrée.',
        };
        $sms->send($commande->client?->telephone, $messageSms);

        return response()->json($commande->load('produits'));
    }

    // Admin : toutes les commandes
    public function index()
    {
        return response()->json(
            Commande::with('client:id,nom,prenom', 'produits')->latest()->paginate(20)
        );
    }

    public function show(Commande $commande)
    {
        $user = request()->user();
        $estClientProprietaire = $user->role->nom === 'client' && $commande->client_id === $user->id;
        $estAgriculteurConcerne = $user->role->nom === 'agriculteur'
            && $commande->produits()->where('user_id', $user->id)->exists();

        abort_unless($estClientProprietaire || $estAgriculteurConcerne, 403);

        return response()->json($commande->load('produits', 'client:id,nom,prenom,telephone'));
    }
}
