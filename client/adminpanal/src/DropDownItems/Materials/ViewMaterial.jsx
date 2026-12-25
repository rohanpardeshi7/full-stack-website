import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  Pencil,
  Search,
  SlidersHorizontal,
  Trash2,
  ToggleLeft,
  RotateCcw,
  Plus,
} from "lucide-react";
import { ToastContainer, toast } from "react-toastify";

const ViewMaterial = () => {
  const [showSearch, setShowSearch] = useState(false);
  const [searchName, setSearchName] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all | true | false
  const [materials, setMaterials] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(false);

  const apiBaseUrl = import.meta.env.VITE_APIBASEURL;

  const fetchMaterials = async (nameQuery = searchName, statusQuery = statusFilter) => {
    try {
      setLoading(true);
      const params = {};
      if (nameQuery.trim()) params.name = nameQuery.trim();
      if (statusQuery !== "all") params.status = statusQuery;

      const res = await axios.get(`${apiBaseUrl}admin/material/view`, { params });
      if (res.data?.status) {
        setMaterials(res.data.data || []);
        setSelectedIds([]);
      }
    } catch (err) {
      console.error("Error fetching materials:", err);
      toast.error("Failed to load materials");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials("", "all");
  }, []);

  const handleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(materials.map((m) => m._id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    fetchMaterials(searchName, statusFilter);
  };

  const handleResetFilter = () => {
    setSearchName("");
    setStatusFilter("all");
    fetchMaterials("", "all");
  };

  const handleStatusChange = async () => {
    if (!selectedIds.length) {
      toast.warning("Please select at least one material");
      return;
    }

    try {
      const res = await axios.post(`${apiBaseUrl}admin/material/changestatus`, {
        ids: selectedIds,
      });
      if (res.data?.status) {
        toast.success("Status updated");
        fetchMaterials();
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to change status");
    }
  };

  const handleBulkDelete = async () => {
    if (!selectedIds.length) {
      toast.warning("Please select at least one material");
      return;
    }

    const confirmed = window.confirm(
      `Delete ${selectedIds.length} selected material(s)?`
    );
    if (!confirmed) return;

    try {
      const res = await axios.post(`${apiBaseUrl}admin/material/multidelete`, {
        ids: selectedIds,
      });
      if (res.data?.status) {
        toast.success("Selected materials deleted");
        fetchMaterials();
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete selected materials");
    }
  };

  const handleSingleDelete = async (id, name) => {
    const confirmed = window.confirm(`Delete material "${name}"?`);
    if (!confirmed) return;

    try {
      const res = await axios.delete(`${apiBaseUrl}admin/material/delete/${id}`);
      if (res.data?.status) {
        toast.success("Material deleted");
        fetchMaterials();
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete material");
    }
  };

  const allSelected =
    materials.length > 0 && selectedIds.length === materials.length;

  return (
    <div className="max-w-7xl mx-auto bg-white border border-slate-200 rounded-2xl shadow-xl mt-6 overflow-hidden select-none">
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between bg-slate-900 text-white px-6 py-4 gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">View Materials</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Total: {materials.length} | Selected: {selectedIds.length}
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2.5">
          <Link
            to="/add-material"
            className="flex items-center gap-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition active:scale-95"
          >
            <Plus size={15} />
            Add Material
          </Link>

          <button
            type="button"
            onClick={() => setShowSearch((prev) => !prev)}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl border border-slate-700 transition active:scale-95 cursor-pointer"
          >
            <SlidersHorizontal size={14} />
            Filter
          </button>

          <button
            type="button"
            onClick={handleStatusChange}
            className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold px-4 py-2.5 rounded-xl transition active:scale-95 cursor-pointer"
          >
            <ToggleLeft size={15} />
            Change Status
          </button>

          <button
            type="button"
            onClick={handleBulkDelete}
            className="flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition active:scale-95 cursor-pointer"
          >
            <Trash2 size={14} />
            Delete Selected
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      {showSearch && (
        <form
          onSubmit={handleFilterSubmit}
          className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center"
        >
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search material name..."
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="all">All Status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>

          <button
            type="submit"
            className="bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold px-5 py-2 rounded-xl transition cursor-pointer"
          >
            Apply
          </button>

          <button
            type="button"
            onClick={handleResetFilter}
            className="flex items-center justify-center gap-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-sm font-semibold px-4 py-2 rounded-xl transition cursor-pointer"
          >
            <RotateCcw size={15} />
            Reset
          </button>
        </form>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-bold">
            <tr>
              <th className="px-6 py-4 text-left w-12">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={handleSelectAll}
                  className="w-4 h-4 rounded border-slate-300 text-purple-600 focus:ring-purple-500"
                />
              </th>
              <th className="px-6 py-4 text-left">Material Name</th>
              <th className="px-6 py-4 text-left">Slug</th>
              <th className="px-6 py-4 text-left">Order</th>
              <th className="px-6 py-4 text-left">Status</th>
              <th className="px-6 py-4 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 bg-white">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-6 py-10 text-center text-slate-400">
                  Loading materials...
                </td>
              </tr>
            ) : materials.length > 0 ? (
              materials.map((material) => (
                <tr
                  key={material._id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="px-6 py-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(material._id)}
                      onChange={() => handleSelectOne(material._id)}
                      className="w-4 h-4 rounded border-slate-300 text-purple-600 focus:ring-purple-500"
                    />
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-800">
                    {material.name}
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-500">
                    {material.slug || "-"}
                  </td>
                  <td className="px-6 py-4 text-slate-600">{material.order}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                        material.status
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          material.status ? "bg-emerald-500" : "bg-rose-500"
                        }`}
                      />
                      {material.status ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <Link
                        to={`/edit-material/${material._id}`}
                        className="p-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 transition"
                        title="Edit Material"
                      >
                        <Pencil size={15} />
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          handleSingleDelete(material._id, material.name)
                        }
                        className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition cursor-pointer"
                        title="Delete Material"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                  No materials found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ToastContainer />
    </div>
  );
};

export default ViewMaterial;