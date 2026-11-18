<?php

namespace App\Http\Controllers;

use App\Models\MessageContact;
use Illuminate\Http\Request;

class ContactController extends Controller
{
    /** POST /api/contact — message du formulaire de contact (public). */
    public function store(Request $request)
    {
        $data = $request->validate([
            'nom' => 'required|string|max:100',
            'email' => 'required|email',
            'sujet' => 'nullable|string|max:150',
            'message' => 'required|string|max:5000',
        ]);

        $messageContact = MessageContact::create($data);

        return response()->json($messageContact, 201);
    }

    /** GET /api/admin/messages-contact — liste paginée des messages (admin). */
    public function index()
    {
        return response()->json(
            MessageContact::latest()->paginate(20)
        );
    }
}
