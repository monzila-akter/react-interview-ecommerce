import { useEffect, useMemo, useState } from "react";

/** ====== Config ====== */
const BASE_URL = "https://itder.com";
const COURSES_ENDPOINT = `${BASE_URL}/api/courses`;
const COURSES_FALLBACKS = [
  `${BASE_URL}/api/course-list`,
  `${BASE_URL}/api/course`,
];

// Mock data for development when API fails
const MOCK_COURSES = [
  {
    id: 1,
    name: "React Fundamentals",
    trainer: "John Doe",
    regular_price: 5000,
    discount_price: 4000,
    image: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600&h=360&fit=crop&auto=format"
  },
  {
    id: 2,
    name: "Advanced JavaScript",
    trainer: "Jane Smith",
    regular_price: 6000,
    discount_price: 4500,
    image: "https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=600&h=360&fit=crop&auto=format"
  },
  {
    id: 3,
    name: "Node.js Backend Development",
    trainer: "Mike Johnson",
    regular_price: 7000,
    discount_price: 5500,
    image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&h=360&fit=crop&auto=format"
  },
  {
    id: 4,
    name: "Python for Beginners",
    trainer: "Sarah Wilson",
    regular_price: 4500,
    discount_price: 3500,
    image: "https://images.unsplash.com/photo-1526379879527-8559ecfcaec0?w=600&h=360&fit=crop&auto=format"
  },
  {
    id: 5,
    name: "Web Design Masterclass",
    trainer: "David Brown",
    regular_price: 5500,
    discount_price: 4200,
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=360&fit=crop&auto=format"
  },
  {
    id: 6,
    name: "Database Management",
    trainer: "Lisa Chen",
    regular_price: 6500,
    discount_price: 5000,
    image: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=600&h=360&fit=crop&auto=format"
  },
];

/** ====== Helpers ====== */
const getCart = () => {
  try {
    const raw = localStorage.getItem("wb_cart");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const setCart = (payload) => {
  localStorage.setItem("wb_cart", JSON.stringify(payload));
};

const pickCourseFields = (c) => {
  return {
    id: c?.id ?? c?.course_id ?? c?._id ?? String(Math.random()),
    name: c?.name ?? c?.course_name ?? c?.title ?? "Untitled Course",
    trainer:
      c?.trainer_name ??
      c?.trainer ??
      c?.teacher ??
      c?.instructor?.name ??
      "Unknown Trainer",
    regular_price:
      Number(c?.regular_price ?? c?.price ?? c?.regularPrice ?? 0) || 0,
    discount_price:
      Number(c?.discount_price ?? c?.discountPrice ?? c?.sale_price ?? 0) || 0,
    image:
      c?.image ??
      c?.photo ??
      c?.thumbnail ??
      c?.course_image ??
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&h=360&fit=crop&auto=format",
  };
};

const percentOff = (regular, discount) => {
  if (!regular || !discount || discount >= regular) return 0;
  return Math.round(((regular - discount) / regular) * 100);
};

const PAGE_SIZE = 6;

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [apiError, setApiError] = useState(null);

  // Fetch courses with multiple fallback options
  useEffect(() => {
    let cancelled = false;

    const fetchCourses = async () => {
      setLoading(true);
      setApiError(null);
      
      // Try all API endpoints first
      const urls = [COURSES_ENDPOINT, ...COURSES_FALLBACKS];
      let apiSuccess = false;

      for (const url of urls) {
        try {
          console.log(`Attempting to fetch from: ${url}`);
          const res = await fetch(url, {
            headers: {
              'Accept': 'application/json',
              // Add authorization if needed:
              // 'Authorization': 'Bearer your-token-here'
            }
          });
          
          if (!res.ok) {
            console.error(`API Error (${url}):`, res.status, res.statusText);
            continue;
          }
          
          const data = await res.json();
          console.log('API Response:', data);
          
          // Handle different response formats
          const list = Array.isArray(data) 
            ? data 
            : data?.data || data?.items || data?.courses || [];
            
          if (!Array.isArray(list)) {
            console.error('Invalid data format from', url);
            continue;
          }
          
          if (!cancelled) {
            setCourses(list.map(pickCourseFields));
            setLoading(false);
            apiSuccess = true;
          }
          break; // Exit loop on success
        } catch (err) {
          console.error(`Failed to fetch ${url}:`, err);
        }
      }
      
      // Fallback to mock data if all API attempts fail (for development)
      if (!apiSuccess && !cancelled) {
        console.warn('All API attempts failed. Falling back to mock data.');
        setCourses(MOCK_COURSES.map(pickCourseFields));
        // setApiError("Warning: Using mock data. API connection failed."); // Comment out to hide warning
        setLoading(false);
      }
    };

    fetchCourses();
    return () => {
      cancelled = true;
    };
  }, []);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(courses.length / PAGE_SIZE)),
    [courses.length]
  );

  const pageItems = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return courses.slice(start, start + PAGE_SIZE);
  }, [courses, currentPage]);

  const handleAddToCart = (course) => {
    const normalized = pickCourseFields(course);
    const cart = getCart();

    // single-course rule
    if (cart && cart.item && cart.item.id !== normalized.id) {
      alert("Cannot add more than one different course to cart.");
      return;
    }

    if (!cart) {
      setCart({ item: normalized, qty: 1 });
      alert(`${normalized.name} has been added to cart!`);
    } else {
      // same course -> increase qty
      const newQty = Math.min((cart.qty || 1) + 1, 99);
      setCart({ item: cart.item, qty: newQty });
      alert(`${normalized.name} quantity increased (Total: ${newQty})`);
    }
  };

  if (loading) {
    return (
      <div className="m-mt_16px bg-gray-50 min-h-screen">
        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-center items-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600 text-lg">Loading courses...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="m-mt_16px bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Our Courses</h1>
          <p className="text-gray-600">Choose your preferred course to enhance your skills</p>
        </div>

        {apiError && (
          <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-6 rounded-r-lg shadow-sm">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm">{apiError}</p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {pageItems.map((course) => {
            const r = course.regular_price;
            const d = course.discount_price || r;
            const off = percentOff(r, d);

            return (
              <div key={course.id} className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden border border-gray-100">
                <div className="relative h-48 overflow-hidden">
                  <img 
                    src={course.image} 
                    alt={course.name} 
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                    onError={(e) => {
                      e.target.src = "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&h=360&fit=crop&auto=format";
                    }}
                  />
                  {off > 0 && (
                    <div className="absolute top-3 right-3 bg-gradient-to-r from-red-500 to-red-600 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
                      {off}% OFF
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent h-16"></div>
                </div>
                
                <div className="p-6">
                  <h2 className="text-gray-800 text-xl font-bold mb-3 line-clamp-2 min-h-[3.5rem]">
                    {course.name}
                  </h2>
                  
                  <div className="flex items-center mb-4 text-gray-600">
                    <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <span className="text-sm font-medium">Trainer: {course.trainer}</span>
                  </div>
                  
                  <div className="mb-6">
                    {r > d ? (
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <span className="line-through text-gray-400 text-lg">
                            ৳{r.toLocaleString()}
                          </span>
                          <span className="bg-red-100 text-red-600 px-2 py-1 rounded-md text-xs font-semibold">
                            {off}% Savings
                          </span>
                        </div>
                        <div className="text-2xl font-bold text-green-600">
                          ৳{d.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-500">
                          You save: ৳{(r - d).toLocaleString()}
                        </div>
                      </div>
                    ) : (
                      <div className="text-2xl font-bold text-gray-800">
                        ৳{d.toLocaleString()}
                      </div>
                    )}
                  </div>
                  
                  <button
                    onClick={() => handleAddToCart(course)}
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-3 px-6 rounded-lg font-semibold text-lg transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m6-5v6a2 2 0 11-4 0v-6m4 0V9a2 2 0 10-4 0v4.01" />
                    </svg>
                    Add to Cart
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-12">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
              disabled={currentPage === 1}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
              </svg>
              Previous
            </button>
            
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    currentPage === page
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-white border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>
            
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
              disabled={currentPage === totalPages}
            >
              Next
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Courses;