import axios from 'axios';
import React, { useEffect, useState } from 'react';
import {
  IoTrash,
  IoPencil,
  IoInformationCircleOutline,
  IoClose,
  IoAdd,
  IoToggle,
} from 'react-icons/io5';
import { Link } from 'react-router-dom';

function ProductItemsTable() {
  const [data, setData] = useState([]);
  const [ids, setIds] = useState([]);
  const [path, setPath] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);

  const apibaseurl = import.meta.env.VITE_APIBASEURL;

  const getProduct = () => {
    axios
      .get(`${apibaseurl}admin/product/view`)
      .then((res) => res.data)
      .then((finalRes) => {
        if (finalRes.status) {
          setData(Array.isArray(finalRes.data) ? finalRes.data : []);
          setPath(finalRes.path || '');
          setIds([]);
        }
      })
      .catch((err) => console.error('Error fetching products:', err));
  };

  const deleteProduct = (id) => {
    const ok = window.confirm('Are you sure you want to delete this product?');
    if (!ok) return;

    axios
      .delete(`${apibaseurl}admin/product/delete/${id}`)
      .then((res) => res.data)
      .then((finalRes) => {
        if (finalRes.status) {
          alert(finalRes.message || 'Product deleted');
          getProduct();
        }
      })
      .catch((err) => {
        console.error('Error deleting product:', err);
        alert('Product delete nahi ho paya');
      });
  };

  const handleCheckValue = (e) => {
    const val = e.target.value;
    if (e.target.checked) {
      setIds((prev) => [...prev, val]);
    } else {
      setIds((prev) => prev.filter((item) => item !== val));
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setIds(data.map((item) => item._id));
    } else {
      setIds([]);
    }
  };

  const handleBulkDelete = () => {
    if (!ids.length) {
      alert('Please select at least one product');
      return;
    }
    const ok = window.confirm(`Delete ${ids.length} selected product(s)?`);
    if (!ok) return;

    axios
      .post(`${apibaseurl}admin/product/multidelete`, { ids })
      .then((res) => res.data)
      .then((finalRes) => {
        if (finalRes.status) {
          alert(finalRes.message || 'Selected products deleted');
          getProduct();
        }
      })
      .catch((err) => {
        console.error('Bulk delete error:', err);
        alert('Bulk delete nahi ho paya');
      });
  };

  const handleStatusChange = () => {
    if (!ids.length) {
      alert('Please select at least one product');
      return;
    }

    axios
      .post(`${apibaseurl}admin/product/changestatus`, { ids })
      .then((res) => res.data)
      .then((finalRes) => {
        if (finalRes.status) {
          getProduct();
        }
      })
      .catch((err) => {
        console.error('Status change error:', err);
        alert('Status update nahi ho paya');
      });
  };

  useEffect(() => {
    getProduct();
  }, []);

  const allSelected = data.length > 0 && ids.length === data.length;

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-200 relative overflow-hidden">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-slate-900 text-white px-6 py-4 gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Product Items</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Total: {data.length} | Selected: {ids.length}
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2.5">
          <Link
            to="/add-product"
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition active:scale-95"
          >
            <IoAdd size={16} />
            Add Product
          </Link>

          <button
            type="button"
            onClick={handleStatusChange}
            className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold px-4 py-2.5 rounded-xl transition active:scale-95 cursor-pointer"
          >
            <IoToggle size={16} />
            Change Status
          </button>

          <button
            type="button"
            onClick={handleBulkDelete}
            className="flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition active:scale-95 cursor-pointer"
          >
            <IoTrash size={15} />
            Delete Selected ({ids.length})
          </button>
        </div>
      </div>

      {/* Table Section */}
      <div className="overflow-x-auto p-4">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={handleSelectAll}
                  className="form-checkbox h-4 w-4 text-blue-600 rounded cursor-pointer"
                />
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                S. No.
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Thumbnail
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Product Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Category Details
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Description
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                Action
              </th>
            </tr>
          </thead>

          <tbody className="bg-white divide-y divide-gray-200">
            {data.map((product, index) => (
              <tr key={product._id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-4 whitespace-nowrap">
                  <input
                    type="checkbox"
                    value={product._id}
                    checked={ids.includes(product._id)}
                    onChange={handleCheckValue}
                    className="form-checkbox h-4 w-4 text-blue-600 rounded cursor-pointer"
                  />
                </td>

                <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">
                  {index + 1}
                </td>

                <td className="px-6 py-4 whitespace-nowrap">
                  <img
                    src={path + product.image}
                    alt={product.name}
                    className="h-14 w-14 object-cover rounded-md border border-gray-200 shadow-sm"
                    onError={(e) => {
                      e.currentTarget.src = 'https://via.placeholder.com/60x60?text=No+Image';
                    }}
                  />
                </td>

                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex flex-col space-y-1">
                    <span className="text-sm font-semibold text-gray-900">{product.name}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedProduct(product)}
                      className="inline-flex items-center text-xs text-blue-600 hover:text-blue-800 font-medium hover:underline w-max cursor-pointer"
                    >
                      <IoInformationCircleOutline className="mr-1 text-sm" /> View All Details
                    </button>
                  </div>
                </td>

                <td className="px-6 py-4 text-sm text-gray-600">
                  <span className="font-medium text-gray-900">{product.parant?.name || 'N/A'}</span>
                  {product.subCategory?.name && (
                    <span className="text-xs block text-gray-500">Sub: {product.subCategory.name}</span>
                  )}
                </td>

                <td className="px-6 py-4 max-w-xs text-sm text-gray-500">
                  <p className="line-clamp-2">{product.description || 'No description available'}</p>
                </td>

                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      product.status === 'Active' || product.status === true
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {product.status ? 'Active' : 'Inactive'}
                  </span>
                </td>

                <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                  <div className="flex items-center justify-center space-x-3">
                    <Link to={`/edit-product/${product._id}`}>
                      <button
                        type="button"
                        title="Edit"
                        className="p-1 text-yellow-600 hover:text-yellow-900 hover:bg-yellow-50 rounded transition-colors cursor-pointer"
                      >
                        <IoPencil className="text-lg" />
                      </button>
                    </Link>
                    <button
                      type="button"
                      title="Delete"
                      onClick={() => deleteProduct(product._id)}
                      className="p-1 text-red-600 hover:text-red-900 hover:bg-red-50 rounded transition-colors cursor-pointer"
                    >
                      <IoTrash className="text-lg" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Detail Popup Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-6 relative max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-900">Product Full Details</h3>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 cursor-pointer"
              >
                <IoClose className="text-2xl" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm text-gray-700">
              <div className="flex gap-4 items-center">
                <img
                  src={path + selectedProduct.image}
                  alt={selectedProduct.name}
                  className="h-20 w-20 object-cover rounded-lg border"
                />
                <div>
                  <h4 className="font-semibold text-base text-gray-900">{selectedProduct.name}</h4>
                  <p className="text-gray-500">Order Seq: {selectedProduct.order}</p>
                  <p className="text-gray-500">Type: {selectedProduct.productType || 'Standard'}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 bg-gray-50 p-3 rounded-lg border border-gray-100">
                <div><span className="font-semibold">Parent:</span> {selectedProduct.parant?.name || 'N/A'}</div>
                <div><span className="font-semibold">Sub Cat:</span> {selectedProduct.subCategory?.name || 'N/A'}</div>
                <div><span className="font-semibold">Actual Price:</span> ₹{selectedProduct.actualPrice}</div>
                <div><span className="font-semibold">Sale Price:</span> ₹{selectedProduct.salePrice}</div>
                <div><span className="font-semibold">Stock:</span> {selectedProduct.stock}</div>
                <div>
                  <span className="font-semibold">Color:</span>{' '}
                  {Array.isArray(selectedProduct.colors)
                    ? selectedProduct.colors.map((c) => c.name || c).join(', ') || 'N/A'
                    : selectedProduct.colors?.name || 'N/A'}
                </div>
              </div>

              <div>
                <span className="font-semibold block mb-1">Description:</span>
                <p className="text-gray-600 bg-gray-50 p-3 rounded border border-gray-100 leading-relaxed">
                  {selectedProduct.description || 'No description provided.'}
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 font-medium transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductItemsTable;