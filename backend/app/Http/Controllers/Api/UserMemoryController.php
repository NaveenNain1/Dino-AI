<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\UserMemory;
use Illuminate\Http\Request;

class UserMemoryController extends Controller
{
    //
    public function store(Request $request){
        $request->validate([
            'memory'=>'string|required',
            'category'=>'string|required'
        ]);
        UserMemory::create([
            'user_id'=>$request->user()->id,
            'memory'=>$request->memory,
            'category'=>$request->category
        ]);
        return response()->json([
            'message'=>'Memory saved successfully'
        ]);
    }
    public function getMemory(Request $request){
        return response()->json([
            'memories'=>UserMemory::where('user_id',$request->user()->id)->get()
        ]);
    }
}
