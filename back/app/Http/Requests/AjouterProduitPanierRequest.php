<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AjouterProduitPanierRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // le contrôle se fait via le middleware auth:api sur la route
    }

    public function rules(): array
    {
        return [
            'produit_id' => ['required', 'integer', 'exists:produits,id'],
            'quantite' => ['nullable', 'integer', 'min:1'],
        ];
    }
}
