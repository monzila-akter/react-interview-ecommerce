import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

const BASE_URL = "https://itder.com";
const ORDER_DETAILS_ENDPOINT = (id) => `${BASE_URL}/api/orders/${id}`;

const getLocalOrder = (id) => {
  const all = JSON.parse(localStorage.getItem("orders") || "{}");
  return all[id] || null;
};

const OrderDetails = () => {
  const [orderId, setOrderId] = useState("");
  const [data, setData] = useState(null);
  const [photoUrl, setPhotoUrl] = useState(null);

  useEffect(() => {
    const fromSearch = localStorage.getItem("search_order_id");
    const fromLast = localStorage.getItem("last_order_id");
    const id = fromSearch || fromLast || "";
    setOrderId(id);
  }, []);

  useEffect(() => {
    const load = async () => {
      if (!orderId) return;
      try {
        const res = await fetch(ORDER_DETAILS_ENDPOINT(orderId));
        if (res.ok) {
          const json = await res.json();
          setData(json?.data || json);
          return;
        }
        throw new Error("Not ok");
      } catch {
        const local = getLocalOrder(orderId);
        if (local) setData(local);
      }
    };
    load();
  }, [orderId]);

  useEffect(() => {
    // Handle student photo URL creation
    if (data?.studentPhoto) {
      if (typeof data.studentPhoto === 'string') {
        // If it's already a URL string
        setPhotoUrl(data.studentPhoto);
      } else if (data.studentPhoto instanceof File || data.studentPhoto instanceof Blob) {
        // If it's a File or Blob object
        const url = URL.createObjectURL(data.studentPhoto);
        setPhotoUrl(url);
        return () => URL.revokeObjectURL(url); // Cleanup
      }
    }
  }, [data?.studentPhoto]);

  const cart = useMemo(() => data?.cart ? data.cart : null, [data]);
  const total = data?.total ?? (cart ? cart.unit_price * cart.quantity : 0);

  if (!data) {
    return (
      <div className="mt-5 border mx-2 p-6 text-center">
        <div className="bg-[#6f42c1] text-white p-6 text-center mb-5">
          <h2 className='text-5xl font-bold'>Order Details</h2>
        </div>
        <p className="text-xl py-10">No order information found</p>
        <Link 
          to="/" 
          className="px-6 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
        >
          Return to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-5 border mx-2">
      <div className="bg-[#6f42c1] text-white p-6 text-center mb-5">
        <h2 className='text-5xl font-bold'>Order Details</h2>
      </div>

      <div className="bg-white shadow-md rounded-lg p-6">
        <div className="text-center flex flex-col justify-center items-center mb-6">
          <p className="text-xl font-bold">Order Information</p>
          <p className="p-3 rounded-md my-2 w-fit border bg-purple-100 font-bold text-lg">
            Order ID: <span className="font-semibold">{orderId || "N/A"}</span>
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

        <div className="mt-6 flex justify-center">
          <Link 
            to="/" 
            className="px-6 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
          >
            Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;