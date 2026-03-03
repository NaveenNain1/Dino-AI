<?php

namespace App\Http\Controller\Api;

use Illuminate\Http\Request;
use App\Models\UserContact;
use Illuminate\Validation\Rule;
class UserContactController extends Controller
{
    public function getContacts(Request $req){
        return response()->json(
            UserContacts::where("user_id",$req->user()->id)->get(),200

        );

    }
    public function createContact(Request $req){
        $req->validate([
            'name' => "string|required|max:225",
            'email' => "string|required|email|max:225|unique:user_contacts,email",
            'phone' => "string|nullable|max:15"
        ]);
        UserContact::create([
            'user_id'=>$req->user()->id,
            'name'=>$req->name,
            'email'=>$req->email,
            'phone'=>$req->phone
        ]);
        return response()->json(['message' => 'Contact created successfully'], 201);
    }
    public function deleteContact(Request $req,$id){
        $contact = UserContact::where('user_id', $req->user()->id)->where('id', $id)->first();
        if (!$contact) {
            return response()->json(['message' => 'Contact not found'], 404);
        }
        $contact->delete();
        return response()->json(['message' => 'Contact deleted successfully']);
    }
    public function updateContact(Request $req,$id){
        $contact = UserContact::where('user_id', $req->user()->id)->where('id', $id)->first();
        if (!$contact) {
            return response()->json(['message' => 'Contact not found'], 404);
        }
         $req->validate([
            'name' => "string|required|max:225",
  'email' => "string|required|email|max:225|unique:user_contacts,email,$id",
              'phone' => "string|nullable|max:15"
        ]);
        UserContacts::where("user_id",$id)->update([
             'name'=>$req->name,
            'email'=>$req->email,
            'phone'=>$req->phone
        ]);
        return response()->json(['message'=>"Contact deleted successfully"],201);
    }
}
