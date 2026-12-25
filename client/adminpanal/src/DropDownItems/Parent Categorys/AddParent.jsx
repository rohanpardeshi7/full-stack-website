import axios from 'axios';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';

const AddCategory = () => {
  const [file, setFile] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const apibaseurl = import.meta.env.VITE_APIBASEURL;

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      setFile(droppedFile);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.target);
    if (file) {
      formData.set('image', file);
    }

    try {
      const res = await axios.post(`${apibaseurl}admin/category/create`, formData);
      const finalres = res.data;

      if (finalres.status) {
        setError(null);
        toast.success('Category Added');
        setTimeout(() => {
          navigate('/view-parent-category');
        }, 1500);
      } else {
        setError(finalres.error || {});
      }
    } catch (err) {
      if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error);
      } else {
        toast.error('Something went wrong on server!');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border rounded p-4 bg-white">
      <div className="bg-gray-100 px-4 py-2 rounded-t border-b">
        <h2 className="text-lg font-semibold">Add Category</h2>
      </div>

      {/* Form Start */}
      <form onSubmit={handleSubmit}>
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Category Image */}
          <div>
            {error?.image && <span className="text-red-500 text-sm block mb-1">{error.image}</span>}
            <label className="block font-semibold mb-1">Category Image</label>
            <div
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              className="border border-dashed border-gray-400 rounded w-full h-60 flex items-center justify-center text-gray-400 text-sm cursor-pointer"
              onClick={() => document.getElementById('fileInput').click()}
            >
              {file ? (
                file.name
              ) : (
                <div className="text-center">
                  <svg
                    className="mx-auto mb-2 h-6 w-6 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 16V4a1 1 0 011-1h8a1 1 0 011 1v12m-5 4h.01"
                    />
                  </svg>
                  Drag and drop
                </div>
              )}
            </div>
            <input
              type="file"
              id="fileInput"
              name="image"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {/* Category Name & Order */}
          <div className="space-y-4">
            <div>
              {error?.name && <span className="text-red-500 text-sm block mb-1">{error.name}</span>}
              <label className="block font-semibold mb-1">Category Name</label>
              <input
                type="text"
                name="name"
                placeholder="Category Name"
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              {error?.order && <span className="text-red-500 text-sm block mb-1">{error.order}</span>}
              <label className="block font-semibold mb-1">Order</label>
              <input
                type="number"
                name="order"
                placeholder="Order"
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="px-4 pb-4">
          <button
            type="submit"
            disabled={loading}
            className="bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white px-4 py-2 rounded cursor-pointer"
          >
            {loading ? 'Adding...' : 'Add Category'}
          </button>
        </div>
      </form>
      {/* Form End */}
      <ToastContainer />
    </div>
  );
};

export default AddCategory;