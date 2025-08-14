import React, { useMemo, useState } from "react";
import { RiDeleteBin5Line } from "react-icons/ri";
import { Link, useNavigate } from "react-router-dom";

const BASE_URL = "https://itder.com";
const ORDER_SUBMIT_ENDPOINT = `${BASE_URL}/api/orders`;

const getCart = () => {
  try {
    const raw = localStorage.getItem("wb_cart");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const setCart = (payload) => localStorage.setItem("wb_cart", JSON.stringify(payload));
const clearCart = () => localStorage.removeItem("wb_cart");

const persistOrderLocal = (order) => {
  const id = order?.order_id || `ITDER-${Date.now()}`;
  const all = JSON.parse(localStorage.getItem("orders") || "{}");
  all[id] = { ...order, order_id: id };
  localStorage.setItem("orders", JSON.stringify(all));
  localStorage.setItem("last_order_id", id);
  localStorage.setItem("search_order_id", id);
  return id;
};

const Checkout = () => {
  const cart = getCart();
  const navigate = useNavigate();
  const [photoFile, setPhotoFile] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phoneNo: "",
    fatherMotherName: "",
    fatherMotherPhone: "",
    schoolColageName: "",
    jobTitle: "",
    localGuardianName: "",
    localGuardianPhone: "",
    nidNo: "",
    dateOfBirth: "",
    gender: "",
    bloodGroup: "",
    presentAddress: "",
    permanentAddress: "",
    studentPhoto: null
  });

  const total = useMemo(() => {
    if (!cart) return 0;
    const unit = cart.item.discount_price || cart.item.regular_price || 0;
    return unit * (cart.qty || 1);
  }, [cart]);

  const quantity = cart?.qty || 0;
  const unitPrice = cart ? (cart.item.discount_price || cart.item.regular_price || 0) : 0;

  const inc = () => {
    if (!cart) return;
    const qty = Math.min((cart.qty || 1) + 1, 99);
    const updated = { ...cart, qty };
    setCart(updated);
    window.dispatchEvent(new Event('cartUpdated'));
    window.location.reload();
  };

  const dec = () => {
    if (!cart) return;
    const qty = Math.max((cart.qty || 1) - 1, 1);
    const updated = { ...cart, qty };
    setCart(updated);
    window.dispatchEvent(new Event('cartUpdated'));
    window.location.reload();
  };

  const remove = () => {
    clearCart();
    window.dispatchEvent(new Event('cartUpdated'));
    alert("Item removed from cart");
    window.location.reload();
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      setForm(prev => ({ ...prev, studentPhoto: file }));
    }
  };

  const handleSubmit = async (e) => {
    e?.preventDefault?.();

    if (!cart) {
      alert("Cart is empty. Please add a course first.");
      return;
    }
    if (!form.name || !form.phoneNo) {
      alert("Name and Phone Number are required.");
      return;
    }

    const payload = {
      ...form,
      cart: {
        course_id: cart.item.id,
        name: cart.item.name,
        trainer: cart.item.trainer,
        image: cart.item.image,
        unit_price: unitPrice,
        quantity: quantity,
        subtotal: total,
      },
      total,
    };

    try {
      const res = await fetch(ORDER_SUBMIT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Bad response");
      const data = await res.json();
      const newId = data?.order_id || data?.data?.order_id || data?.id || `ITDER-${Date.now()}`;
      
      persistOrderLocal({ ...payload, order_id: newId });
      clearCart();
      alert(`Order successful! Your Order ID: ${newId}`);
      navigate("/order-details");
      return;
    } catch {
      const newId = persistOrderLocal(payload);
      clearCart();
      alert(`(Local) Order submitted! Order ID: ${newId}`);
      navigate("/order-details");
    }
  };

  return (
    <div className="mt-5 border mx-2">
      <div className="bg-[#6f42c1] text-white p-6 text-center mb-5">
        <h2 className='text-5xl font-bold'>Trainee Admission Form</h2>
      </div>

      <form className="bg-white shadow-md rounded-lg p-6" onSubmit={handleSubmit}>
        {/* Form Fields arranged exactly like the screenshot */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {/* Column 1 */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Name"
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                value={form.name}
                onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Father/Mother Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Father/Mother Name"
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                value={form.fatherMotherName}
                onChange={(e) => setForm(prev => ({ ...prev, fatherMotherName: e.target.value }))}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Job Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Job Title"
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                value={form.jobTitle}
                onChange={(e) => setForm(prev => ({ ...prev, jobTitle: e.target.value }))}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                NID No <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="NID No"
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                value={form.nidNo}
                onChange={(e) => setForm(prev => ({ ...prev, nidNo: e.target.value }))}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Gender <span className="text-red-500">*</span>
              </label>
              <select
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                value={form.gender}
                onChange={(e) => setForm(prev => ({ ...prev, gender: e.target.value }))}
                required
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Present Address <span className="text-red-500">*</span>
              </label>
              <textarea
                placeholder="Present Address"
                rows="3"
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                value={form.presentAddress}
                onChange={(e) => setForm(prev => ({ ...prev, presentAddress: e.target.value }))}
                required
              />
            </div>
          </div>

          {/* Column 2 */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                placeholder="Email"
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                value={form.email}
                onChange={(e) => setForm(prev => ({ ...prev, email: e.target.value }))}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Father/Mother Phone <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                placeholder="Phone"
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                value={form.fatherMotherPhone}
                onChange={(e) => setForm(prev => ({ ...prev, fatherMotherPhone: e.target.value }))}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Local Guardian Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Local Guardian Name"
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                value={form.localGuardianName}
                onChange={(e) => setForm(prev => ({ ...prev, localGuardianName: e.target.value }))}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date Of Birth <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                placeholder="DD-MM-YYYY"
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                value={form.dateOfBirth}
                onChange={(e) => setForm(prev => ({ ...prev, dateOfBirth: e.target.value }))}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Blood Group <span className="text-red-500">*</span>
              </label>
              <select
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                value={form.bloodGroup}
                onChange={(e) => setForm(prev => ({ ...prev, bloodGroup: e.target.value }))}
                required
              >
                <option value="">Select Group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Permanent Address <span className="text-red-500">*</span>
              </label>
              <textarea
                placeholder="Permanent Address"
                rows="3"
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                value={form.permanentAddress}
                onChange={(e) => setForm(prev => ({ ...prev, permanentAddress: e.target.value }))}
                required
              />
            </div>
          </div>
        </div>

        {/* Student Photo Upload */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Student Photo <span className="text-red-500">*</span>
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-purple-500 transition-colors">
            <div className="flex flex-col items-center space-y-2">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 48 48">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" />
              </svg>
              <div>
                <button
                  type="button"
                  className="text-purple-600 hover:text-purple-500 font-medium"
                  onClick={() => document.getElementById('photo-upload').click()}
                >
                  Upload Photo
                </button>
                <p className="text-sm text-gray-500">or drag and drop</p>
              </div>
              {photoFile && (
                <p className="text-sm text-green-600">
                  Selected: {photoFile.name}
                </p>
              )}
            </div>
            <input
              id="photo-upload"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoUpload}
              required
            />
          </div>
        </div>

        {/* Phone Number and School/College Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone No <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              placeholder="Phone No"
              className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
              value={form.phoneNo}
              onChange={(e) => setForm(prev => ({ ...prev, phoneNo: e.target.value }))}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              School/College Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="School/College Name"
              className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
              value={form.schoolColageName}
              onChange={(e) => setForm(prev => ({ ...prev, schoolColageName: e.target.value }))}
              required
            />
          </div>
        </div>

        {/* Local Guardian Phone */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Local Guardian Phone <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            placeholder="Local Guardian Phone"
            className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
            value={form.localGuardianPhone}
            onChange={(e) => setForm(prev => ({ ...prev, localGuardianPhone: e.target.value }))}
            required
          />
        </div>

        {/* Cart Section */}
        <div className="mt-8 border-t pt-6">
          <h3 className="text-xl font-bold mb-4">Course Information</h3>
          <div className="lg:flex items-start gap-3">
            <div className="w-full lg:w-[58%] bg-white border-2">
              <table className="w-full">
                <thead>
                  <tr className="border-b-4 border-gray-300">
                    <th className="text-sm w-6/12 font-bold p-2 text-black">Course</th>
                    <th className="text-sm font-bold p-2 text-black">Price</th>
                    <th className="text-sm font-bold p-2 text-black">Quantity</th>
                    <th className="text-sm font-bold p-2 text-black">Sub Total</th>
                  </tr>
                </thead>
                <tbody>
                  {cart ? (
                    <tr className="border-b border-gray-300">
                      <td>
                        <div className="flex items-center justify-center">
                          <div className="w-[20%] text-center flex items-center justify-center">
                            <RiDeleteBin5Line
                              className="text-xl hover:text-red-500 cursor-pointer"
                              onClick={remove}
                            />
                          </div>
                          <div className="flex flex-col text-center justify-center items-center py-2 w-[80%]">
                            <div className="mask">
                              <img
                                className="h-[40px] w-[70px]"
                                src={cart.item.image}
                                alt='Course'
                                onError={(e) => {
                                  e.target.src = "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&h=360&fit=crop&auto=format";
                                }}
                              />
                            </div>
                            <p className="text-sm px-2 text-center flex">
                              {cart.item.name} <span className="hidden lg:flex">- {cart.item.trainer}</span>
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <p className="text-sm font-bold p-2 text-black text-center">
                          ৳{unitPrice.toLocaleString()}
                        </p>
                      </td>
                      <td>
                        <div className="flex justify-center">
                          <div className="border">
                            <button
                              className="px-4 w-[30px] font-bold my-1.5"
                              onClick={dec}
                              type="button"
                            >
                              -
                            </button>
                          </div>
                          <div className="border-y">
                            <input
                              type="number"
                              className="font-bold w-[30px] lg:w-[60px] px-2 text-center mx-auto h-full"
                              value={quantity}
                              onChange={(e) => {
                                const val = Math.max(1, Math.min(99, Number(e.target.value) || 1));
                                const updated = { ...cart, qty: val };
                                setCart(updated);
                                window.dispatchEvent(new Event('cartUpdated'));
                                window.location.reload();
                              }}
                            />
                          </div>
                          <div className="border">
                            <button
                              className="px-4 w-[30px] font-bold my-1.5"
                              onClick={inc}
                              type="button"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </td>
                      <td>
                        <p className="text-sm font-bold p-2 text-black text-center">
                          ৳{total.toLocaleString()}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    <tr>
                      <td colSpan={4} className="text-center py-6">
                        Cart is empty
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="lg:w-[41%] bg-white border-2">
              <div className="px-6">
                <h2 className="font-bold text-start pt-2 pb-1 border-b-2 border-black">
                  Cart Summary
                </h2>
                <div className="py-3 flex justify-between border-b border-gray-300">
                  <p className="text-black font-bold">Total Price</p>
                  <p className="text-black font-bold">
                    ৳{total.toLocaleString()}
                  </p>
                </div>

                <button
                  type="submit"
                  className="font-medium text-white bg-purple-600 hover:bg-purple-700 duration-300 py-3 px-4 block text-center mx-auto w-full mt-4 rounded-md transition-colors"
                >
                  Submit Order
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Checkout;