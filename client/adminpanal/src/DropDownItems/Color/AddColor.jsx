import axios from "axios";
import React, { useEffect, useState } from "react";
import { SketchPicker } from "react-color";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Plus } from "lucide-react";
import { ToastContainer, toast } from "react-toastify";

const AddColors = () => {
  const [name, setName] = useState("");
  const [order, setOrder] = useState("");
  const [code, setCode] = useState("#000000");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const apibaseurl = import.meta.env.VITE_APIBASEURL;
  const navigate = useNavigate();
  const { id } = useParams();

  const resetForm = () => {
    setName("");
    setCode("#000000");
    setOrder("");
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const obj = {
      name: name.trim(),
      code,
      order: Number(order),
    };

    try {
      setLoading(true);
      if (id) {
        const res = await axios.put(`${apibaseurl}admin/color/update/${id}`, obj);
        const finalres = res.data;
        if (finalres.status) {
          setError(null);
          toast.success("Color Updated");
          setTimeout(() => navigate("/view-color"), 1500);
        } else {
          setError(finalres.error || {});
        }
      } else {
        const res = await axios.post(`${apibaseurl}admin/color/create`, obj);
        const finalres = res.data;
        if (finalres.status) {
          setError(null);
          toast.success("Color Added");
          setTimeout(() => navigate("/view-color"), 1500);
        } else {
          setError(finalres.error || {});
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("Request failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      axios
        .get(`${apibaseurl}admin/color/details/${id}`)
        .then((res) => res.data)
        .then((finalRes) => {
          if (finalRes?.data) {
            const { name: cName, order: cOrder, code: cCode } = finalRes.data;
            setName(cName || "");
            setCode(cCode || "#000000");
            setOrder(cOrder ?? "");
          }
        })
        .catch((err) => console.error("Error loading color details:", err));
    } else {
      resetForm();
    }
  }, [id, apibaseurl]);

  return (
    <div className="max-w-5xl mx-auto bg-white border border-gray-200 rounded-2xl shadow-xl mt-10 overflow-hidden select-none">
      {/* Header with Add Color / View Colors Action Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-slate-900 text-white px-6 py-4 gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            {id ? "Update Color 🎨" : "Add Colors 🎨"}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {id ? "Edit existing color details" : "Create a new dynamic color entry"}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {id ? (
            <Link
              to="/add-color"
              onClick={resetForm}
              className="flex items-center gap-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition active:scale-95"
            >
              <Plus size={15} />
              Add Color
            </Link>
          ) : (
            <Link
              to="/view-color"
              className="flex items-center gap-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition active:scale-95"
            >
              <ArrowLeft size={15} />
              View Colors
            </Link>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* Color Name Input */}
        <div>
          {error?.name && (
            <span className="block text-xs font-semibold text-rose-600 mb-1">
              {error.name}
            </span>
          )}
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Color Name
          </label>
          <input
            type="text"
            placeholder="e.g. Royal Blue, Crimson Red"
            value={name}
            name="name"
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
          />
        </div>

        {/* Color Picker Component Row */}
        <div>
          {error?.code && (
            <span className="block text-xs font-semibold text-rose-600 mb-1">
              {error.code}
            </span>
          )}
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Select Color
          </label>
          <div className="flex flex-col sm:flex-row items-start gap-6">
            <div className="shadow-sm rounded-xl overflow-hidden border border-gray-100">
              <SketchPicker
                color={code}
                onChange={(updatedColor) => setCode(updatedColor.hex)}
              />
            </div>

            <div className="flex flex-col items-center gap-2 bg-slate-50 border border-gray-100 p-4 rounded-2xl w-full sm:w-36 justify-center min-h-[150px]">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Preview
              </span>
              <div
                className="w-16 h-16 border border-gray-200 rounded-2xl shadow-inner transition-all duration-200"
                style={{ backgroundColor: code }}
              />
              <span className="text-xs font-mono font-bold bg-white px-2 py-1 border border-gray-200 rounded-md text-slate-600">
                {code}
              </span>
            </div>
          </div>
        </div>

        {/* Display/Sorting Order Input */}
        <div>
          {error?.order && (
            <span className="block text-xs font-semibold text-rose-600 mb-1">
              {error.order}
            </span>
          )}
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Order Sequence
          </label>
          <input
            type="number"
            placeholder="e.g. 1, 2, 3"
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            required
            className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
          />
        </div>

        {/* Submit Action Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white font-bold text-sm py-3 rounded-xl shadow-md transition-all duration-200 cursor-pointer active:scale-[0.98]"
          >
            {loading
              ? id
                ? "Updating..."
                : "Adding..."
              : id
              ? "Update Color to Database"
              : "Add Color to Database"}
          </button>
        </div>
      </form>
      <ToastContainer />
    </div>
  );
};

export default AddColors;