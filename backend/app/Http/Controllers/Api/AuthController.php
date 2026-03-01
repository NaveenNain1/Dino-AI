<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\OtpMail;
use App\Models\Otp;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;

class AuthController extends Controller
{
    //
    public function sendOtp(Request $request){
        $request->validate([
            'email'=>'required|email'
        ]);
        $otp = Otp::create([
            'email'=>$request->email,
            'token'=>md5(time().rand(9999,999999)),
            'otp'=>rand(1000,9999)
        ]);
Mail::to($request->email)->send(new OtpMail($otp->otp));
return response()->json([
    'token'=>$otp->token,
    'isAlreadyRegistered'=>User::where('email',$request->email)->exists()
]);
    }
    public function loginWithOtp(Request $request)  {
        $request->validate([
            'token'=>'required',
            'otp'=>'required',

        ]);
        $otp = Otp::where('token',$request->token)->firstorfail();
        if(!User::where('email',$otp->email)->exists() and !filled($request->name)){
return response([
                'message'=>'Name is required'
            ],422);
        }
        if($otp->otp != $request->otp){
            return response([
                'message'=>'You entered a wrong otp.'
            ],401);
        }
   $user = User::where('email',$otp->email)->first();
   if(!$user){
    $user = User::create([
        'name'=>$request->name,
        'email'=>$otp->email,
        'password'=>Hash::make("12345678"),
        'email_verified_at'=>Carbon::now()
    ]);

   }
   return response()->json([
    'message'=>'Login success',
    'token'=>$user->createToken('auth_token')->plainTextToken,
    'user'=>$user
   ]);
    }
}
