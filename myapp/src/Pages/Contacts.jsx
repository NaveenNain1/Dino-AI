import React from "react";

const Contacts = ()=>{
    return (
        <>
        <div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-300/10 md:col-span-1 p-3">
<h1 className="title text-center text-2xl underline">Add Contact</h1>
<form>
    <label htmlFor="name"  className="-mb-5">Name*</label>
    <input className="form-input w-full! mb-1 " required name="name" id="name" placeholder="Contact Name"/>
  <label htmlFor="mobile">Mobile</label>
    <input className="form-input w-full! mb-1" name="mobile" id="mobile" placeholder="Contact Name"/>
  <label htmlFor="email">Email Address*</label>
    <input className="form-input w-full! mb-1" required name="email" id="email" placeholder="Contact Name"/>

<center><button className="mt-4 p-1 border rounded-2xl px-4" >Save</button></center>
 
</form>

                </div>
                      <div className="bg-gray-300/10 md:col-span-2 p-3">
<h1 className="title text-center text-2xl underline">Contacts</h1>
 

                </div>
            </div>
        </div>
        </>
    );
}
export default Contacts;