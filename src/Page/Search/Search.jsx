import React, { useState, useEffect, useMemo } from "react";

// Mock search icon component
const SearchIcon = () => (
  <svg 
    className="text-2xl text-black absolute right-2 top-2 cursor-pointer w-6 h-6" 
    fill="none" 
    stroke="currentColor" 
    viewBox="0 0 24 24"
  >
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

const BASE_URL = "https://itder.com";
const ORDER_DETAILS_ENDPOINT = (id) => `${BASE_URL}/api/orders/${id}`;

// Global orders storage - matches your checkout page implementation
window.submittedOrders = window.submittedOrders || {};

const getLocalOrder = (id) => {
  // Try to get from global storage first (for artifact demo)
  if (window.submittedOrders[id]) {
    return window.submittedOrders[id];
  }
  
  // Try to get from localStorage format (matches your actual app)
  try {
    const orders = JSON.parse(localStorage?.getItem?.("orders") || "{}");
    return orders[id] || null;
  } catch {
    return null;
  }
};

// Map checkout form fields to order details display fields
const mapOrderData = (rawData) => {
  if (!rawData) return null;
  
  return {
    // Map checkout form fields to order details expected fields
    name: rawData.fullName,
    email: rawData.email,
    phoneNo: rawData.mobile,
    fatherMotherName: rawData.parentName,
    fatherMotherPhone: rawData.parentNumber,
    dateOfBirth: rawData.dob,
    gender: rawData.gender,
    schoolColageName: rawData.school,
    jobTitle: rawData.jobInfo,
    localGuardianName: rawData.guardianName,
    localGuardianPhone: rawData.guardianName, // You might need to add this field to checkout
    nidNo: rawData.nid,
    bloodGroup: rawData.bloodGroup,
    presentAddress: rawData.presentAddress,
    permanentAddress: rawData.permanentAddress,
    cart: rawData.cart,
    total: rawData.total,
    order_id: rawData.order_id
  };
};

const Search = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [orderId, setOrderId] = useState("");
  const [data, setData] = useState(null);
  const [photoUrl, setPhotoUrl] = useState(null);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    const id = (searchTerm || "").trim();
    if (!id) {
      alert("Order ID লিখুন।");
      return;
    }
    
    setIsSearching(true);
    setOrderId(id);
    
    try {
      // Try to fetch from API first
      const res = await fetch(ORDER_DETAILS_ENDPOINT(id));
      if (res.ok) {
        const json = await res.json();
        const mappedData = mapOrderData(json?.data || json);
        setData(mappedData);
        setIsSearching(false);
        return;
      }
      throw new Error("Not ok");
    } catch {
      // Fall back to local storage
      const local = getLocalOrder(id);
      if (local) {
        const mappedData = mapOrderData(local);
        setData(mappedData);
      } else {
        setData(null);
      }
      setIsSearching(false);
    }
  };

  useEffect(() => {
    // Handle student photo URL creation
    if (data?.studentPhoto) {
      if (typeof data.studentPhoto === 'string') {
        setPhotoUrl(data.studentPhoto);
      } else if (data.studentPhoto instanceof File || data.studentPhoto instanceof Blob) {
        const url = URL.createObjectURL(data.studentPhoto);
        setPhotoUrl(url);
        return () => URL.revokeObjectURL(url);
      }
    }
  }, [data?.studentPhoto]);

  const cart = useMemo(() => data?.cart ? data.cart : null, [data]);
  const total = data?.total ?? (cart ? cart.unit_price * cart.quantity : 0);

  // Helper function to store demo order for testing
  const addDemoOrder = () => {
    const demoId = `ITDER-${Date.now()}`;
    const demoOrder = {
      fullName: "জন স্মিথ",
      email: "john@example.com",
      mobile: "01712345678",
      parentName: "রবার্ট স্মিথ",
      parentNumber: "01798765432",
      dob: "1995-05-15",
      gender: "Male",
      school: "ঢাকা বিশ্ববিদ্যালয়",
      jobInfo: "ছাত্র",
      guardianName: "আহমেদ হাসান",
      nid: "1234567890123",
      bloodGroup: "B+",
      presentAddress: "ধানমন্ডি, ঢাকা",
      permanentAddress: "সিলেট, বাংলাদেশ",
      cart: {
        name: "ওয়েব ডেভেলপমেন্ট কোর্স",
        trainer: "মোহাম্মদ করিম",
        unit_price: 15000,
        quantity: 1,
        image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&h=360&fit=crop&auto=format"
      },
      total: 15000,
      order_id: demoId
    };
    window.submittedOrders[demoId] = demoOrder;
    alert(`Demo order created with ID: ${demoId}`);
    setSearchTerm(demoId);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Search Section */}
      <div className="flex flex-col text-4xl font-bold items-center justify-center py-8">
        <h1 className="w-[600px] mx-auto mb-6">Search here</h1>
        <div className="h-[52px] relative col-span-4 w-[600px] mx-auto">
          <input
            type="text"
            name="search"
            placeholder="search"
            className="text-black px-2 w-full block h-full outline-0 rounded-[4px] border border-gray-300 focus:border-purple-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSearch();
            }}
          />
          <SearchIcon onClick={handleSearch} />
        </div>
        
        {/* Demo button for testing */}
        <button 
          onClick={addDemoOrder}
          className="mt-4 px-4 py-2 bg-green-500 text-white text-sm rounded hover:bg-green-600"
        >
          Create Demo Order (for testing)
        </button>
      </div>

      {/* Loading State */}
      {isSearching && (
        <div className="text-center py-8">
          <p className="text-xl">Searching...</p>
        </div>
      )}

      {/* Order Details Section */}
      {orderId && !isSearching && (
        <div className="mt-5 border mx-2">
          <div className="bg-[#6f42c1] text-white p-6 text-center mb-5">
            <h2 className='text-5xl font-bold'>Order Details</h2>
          </div>

          {!data ? (
            <div className="bg-white shadow-md rounded-lg p-6 text-center">
              <p className="text-xl py-10">No order information found for ID: {orderId}</p>
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600">
                  <strong>Note:</strong> Only orders submitted through the order form will appear here.
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  Available orders in storage: {Object.keys(window.submittedOrders).length > 0 ? 
                    Object.keys(window.submittedOrders).join(', ') : 'None'}
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-white shadow-md rounded-lg p-6">
              <div className="text-center flex flex-col justify-center items-center mb-6">
                <p className="text-xl font-bold">Order Information</p>
                <p className="p-3 rounded-md my-2 w-fit border bg-purple-100 font-bold text-lg">
                  Order ID: <span className="font-semibold">{orderId}</span>
                </p>
              </div>

              <div className="w-full border flex flex-col md:flex-row md:items-start bg-purple-50 rounded-md p-4 mb-6">
                {/* Personal Information Column */}
                <div className="md:text-base text-sm flex-1 font-semibold md:border-r-2 md:border-purple-200 md:pr-6">
                  <p className="font-bold mb-4 text-purple-800">Personal Information</p>
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <p className="text-purple-600">Name:</p>
                      <p className="text-start">{data?.name || "N/A"}</p>
                    </div>
                    <div className="flex items-start justify-between">
                      <p className="text-purple-600">Email:</p>
                      <p>{data?.email || "N/A"}</p>
                    </div>
                    <div className="flex items-start justify-between">
                      <p className="text-purple-600">Phone Number:</p>
                      <p>{data?.phoneNo || "N/A"}</p>
                    </div>
                    <div className="flex items-start justify-between">
                      <p className="text-purple-600">Father/Mother Name:</p>
                      <p>{data?.fatherMotherName || "N/A"}</p>
                    </div>
                    <div className="flex items-start justify-between">
                      <p className="text-purple-600">Father/Mother Phone:</p>
                      <p>{data?.fatherMotherPhone || "N/A"}</p>
                    </div>
                    <div className="flex items-start justify-between">
                      <p className="text-purple-600">Date of Birth:</p>
                      <p>{data?.dateOfBirth || "N/A"}</p>
                    </div>
                    <div className="flex items-start justify-between">
                      <p className="text-purple-600">Gender:</p>
                      <p>{data?.gender || "N/A"}</p>
                    </div>
                  </div>
                </div>

                {/* Educational/Other Information Column */}
                <div className="md:text-base text-sm flex-1 font-semibold md:px-6 mt-4 md:mt-0">
                  <p className="font-bold mb-4 text-purple-800">Educational Information</p>
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <p className="text-purple-600">School/College:</p>
                      <p>{data?.schoolColageName || "N/A"}</p>
                    </div>
                    <div className="flex items-start justify-between">
                      <p className="text-purple-600">Job Title:</p>
                      <p>{data?.jobTitle || "N/A"}</p>
                    </div>
                    <div className="flex items-start justify-between">
                      <p className="text-purple-600">Local Guardian:</p>
                      <p>{data?.localGuardianName || "N/A"}</p>
                    </div>
                    <div className="flex items-start justify-between">
                      <p className="text-purple-600">Guardian Phone:</p>
                      <p>{data?.localGuardianPhone || "N/A"}</p>
                    </div>
                    <div className="flex items-start justify-between">
                      <p className="text-purple-600">NID Number:</p>
                      <p>{data?.nidNo || "N/A"}</p>
                    </div>
                    <div className="flex items-start justify-between">
                      <p className="text-purple-600">Blood Group:</p>
                      <p>{data?.bloodGroup || "N/A"}</p>
                    </div>
                  </div>
                </div>

                {/* Address Information Column */}
                <div className="md:text-base text-sm flex-1 font-semibold md:border-l-2 md:border-purple-200 md:pl-6 mt-4 md:mt-0">
                  <p className="font-bold mb-4 text-purple-800">Address Information</p>
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <p className="text-purple-600">Present Address:</p>
                      <p className="text-start">{data?.presentAddress || "N/A"}</p>
                    </div>
                    <div className="flex items-start justify-between">
                      <p className="text-purple-600">Permanent Address:</p>
                      <p className="text-start">{data?.permanentAddress || "N/A"}</p>
                    </div>
                    {photoUrl && (
                      <div className="flex flex-col items-start">
                        <p className="text-purple-600 mb-2">Student Photo:</p>
                        <div className="w-32 h-32 rounded-md overflow-hidden border-2 border-purple-200">
                          <img 
                            src={photoUrl} 
                            alt="Student" 
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.src = "https://via.placeholder.com/128";
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Course Information */}
              <div className="mt-6">
                <h3 className="text-xl font-bold mb-4 text-purple-800">Course Information</h3>
                <div className="overflow-x-auto">
                  <table className="w-full border">
                    <thead>
                      <tr className="bg-purple-100">
                        <th className="p-3 text-left border">Course</th>
                        <th className="p-3 text-center border">Price</th>
                        <th className="p-3 text-center border">Quantity</th>
                        <th className="p-3 text-center border">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cart ? (
                        <tr>
                          <td className="p-3 border">
                            <div className="flex items-center">
                              <div className="w-16 h-16 mr-4">
                                <img
                                  className="w-full h-full object-cover"
                                  src={cart.image}
                                  alt={cart.name}
                                  onError={(e) => {
                                    e.target.src = "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&h=360&fit=crop&auto=format";
                                  }}
                                />
                              </div>
                              <div>
                                <p className="font-semibold">{cart.name}</p>
                                <p className="text-sm text-gray-600">Trainer: {cart.trainer}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-3 text-center border">৳{cart.unit_price?.toLocaleString() || 0}</td>
                          <td className="p-3 text-center border">{cart.quantity || 1}</td>
                          <td className="p-3 text-center border font-semibold">৳{total?.toLocaleString() || 0}</td>
                        </tr>
                      ) : (
                        <tr>
                          <td colSpan={4} className="p-3 text-center border">No course found</td>
                        </tr>
                      )}
                    </tbody>
                    {cart && (
                      <tfoot>
                        <tr className="bg-purple-50">
                          <td colSpan={3} className="p-3 text-right border font-bold">Total:</td>
                          <td className="p-3 text-center border font-bold">৳{total?.toLocaleString() || 0}</td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Search;