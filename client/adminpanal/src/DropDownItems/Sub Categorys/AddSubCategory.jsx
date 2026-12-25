import axios from 'axios';
import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';

function AddSubCategoryForm() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);

  const [parentCategory, setParentCategory] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [order, setOrder] = useState('');
  const [parant, setParant] = useState([]);
  const [loading, setLoading] = useState(false);

  const apibaseurl = import.meta.env.VITE_APIBASEURL;
  const navigate = useNavigate();

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.classList.add('border-blue-500', 'bg-blue-50');
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.classList.remove('border-blue-500', 'bg-blue-50');
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.classList.remove('border-blue-500', 'bg-blue-50');

    const files = event.dataTransfer.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFileChange = (event) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFile = (file) => {
    if (file.type.startsWith('image/')) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      toast.error('Please upload an image file (e.g., .jpg, .png, .webp).');
      setSelectedFile(null);
      setPreviewUrl(null);
    }
  };

  const handleClickDragDropArea = () => {
    fileInputRef.current?.click();
  };

  const getParantCateory = () => {
    axios
      .get(`${apibaseurl}admin/subcategory/parant`)
      .then((res) => res.data)
      .then((finalRes) => {
        if (finalRes?.status && Array.isArray(finalRes.data)) {
          setParant(finalRes.data);
        } else {
          setParant([]);
        }
      })
      .catch((err) => {
        console.error('Parent category fetch error:', err);
        setParant([]);
      });
  };

  useEffect(() => {
    getParantCateory();
  }, [apibaseurl]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.target);
    if (selectedFile) {
      formData.set('image', selectedFile);
    }

    try {
      const res = await axios.post(`${apibaseurl}admin/subcategory/create`, formData);
      const finalRes = res.data;

      if (finalRes?.status) {
        toast.success(finalRes.message || 'Sub Category Added');
        setParentCategory('');
        setCategoryName('');
        setOrder('');
        setSelectedFile(null);
        setPreviewUrl(null);
        setTimeout(() => {
          navigate('/view-sub-category');
        }, 1500);
      } else {
        toast.error(finalRes?.message || 'Failed to add sub category');
      }
    } catch (err) {
      console.error('Sub category submit error:', err);
      toast.error(err.response?.data?.message || 'Something went wrong on server!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-4xl mx-auto my-8 overflow-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-slate-900 text-white px-6 py-4 gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Add Sub Category</h2>
          <p className="text-xs text-slate-400 mt-0.5">Create a sub category under a parent category</p>
        </div>

        <Link
          to="/view-sub-category"
          className="flex items-center gap-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition active:scale-95"
        >
          <ArrowLeft size={15} />
          View Sub Categories
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column: Category Image (Drag and Drop) */}
          <div className="flex flex-col space-y-4">
            <label htmlFor="categoryImage" className="text-gray-700 font-medium">
              Category Image
            </label>
            <div
              className="flex flex-col items-center justify-center h-48 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors duration-200"
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={handleClickDragDropArea}
            >
              <input
                type="file"
                id="categoryImage"
                name="image"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleFileChange}
              />
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="max-h-full max-w-full object-contain p-2"
                />
              ) : (
                <>
                  <svg
                    className="w-12 h-12 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                  <p className="mt-2 text-sm text-gray-500">Drag and drop</p>
                </>
              )}
            </div>
          </div>

          {/* Right Column: Form Fields */}
          <div className="flex flex-col space-y-4">
            <div>
              <label htmlFor="parentCategory" className="text-gray-700 font-medium block mb-1">
                Parent Category Name
              </label>
              <select
                id="parentCategory"
                name="parant"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                value={parentCategory}
                onChange={(e) => setParentCategory(e.target.value)}
                required
              >
                <option value="">Select Category</option>
                {parant.map((obj, index) => (
                  <option value={obj._id} key={obj._id || index}>
                    {obj.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="categoryName" className="text-gray-700 font-medium block mb-1">
                Category Name
              </label>
              <input
                type="text"
                name="name"
                id="categoryName"
                placeholder="Category Name"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="order" className="text-gray-700 font-medium block mb-1">
                Order
              </label>
              <input
                type="number"
                id="order"
                name="order"
                placeholder="Category Order"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                value={order}
                onChange={(e) => setOrder(e.target.value)}
                required
              />
            </div>
          </div>
        </div>

        <div className="mt-8">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-purple-600 text-white font-semibold rounded-md shadow-md hover:bg-purple-700 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-colors duration-200 cursor-pointer"
          >
            {loading ? 'Adding...' : 'Add Sub Category'}
          </button>
        </div>
      </form>

      <ToastContainer />
    </div>
  );
}

export default AddSubCategoryForm;