"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import {
  Users,
  Store,
  Package,
  Clock3,
  ShoppingBag,
  Wallet,
  Eye,
  CheckCircle2,
  XCircle,
  Archive,
  Trash2,
  Ban,
  ShieldCheck,
  PlusCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatPrice, formatDate, effectivePrice } from "@/lib/utils";
import DashboardShell from "./DashboardShell";
import {
  ChartCard,
  MonthlyBarChart,
  MonthlyLineChart,
  CategoryPieChart,
} from "./DashboardCharts";
import {
  StatCard,
  StatusBadge,
  RoleBadge,
  EmptyState,
  Spinner,
  Pagination,
  Modal,
  Avatar,
  Stars,
} from "./ui";

function useFetch(path) {
  const [data, setData] = useState(null);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch(path);
      setData(res.data);
      setMeta(res.meta || null);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [path]);
  useEffect(() => {
    load();
  }, [load]);
  return { data, meta, loading, error, reload: load };
}

async function confirmAction({
  title,
  text,
  confirmText = "Yes, continue",
  danger = false,
}) {
  const result = await Swal.fire({
    icon: danger ? "warning" : "question",
    title,
    text,
    showCancelButton: true,
    confirmButtonText: confirmText,
    confirmButtonColor: danger ? "#e11d48" : "#6d28d9",
  });
  return result.isConfirmed;
}

export function AdminOverview() {
  const { data, loading, error } = useFetch("/api/dashboard/admin");
  return (
    <DashboardShell
      role="admin"
      title="Overview"
      subtitle="Platform-wide statistics calculated from live database records."
    >
      {loading ? (
        <Spinner label="Loading admin overview..." />
      ) : error ? (
        <EmptyState title="Could not load overview" message={error} />
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={Users}
              label="Total Users"
              value={data.totalUsers}
              hint={`${data.totalSellers} sellers · ${data.totalBuyers} buyers · ${data.blockedUsers} blocked`}
              tone="violet"
            />
            <StatCard
              icon={Package}
              label="Total Products"
              value={data.totalProducts}
              hint={`${data.approvedProducts} approved`}
              tone="sky"
            />
            <StatCard
              icon={Clock3}
              label="Pending Approvals"
              value={data.pendingApprovals}
              hint={`${data.pendingSellerApplications} seller application(s) pending`}
              tone="amber"
            />
            <StatCard
              icon={Wallet}
              label="Verified Gross Revenue"
              value={formatPrice(data.grossRevenue)}
              hint={`${data.paidOrders} paid orders · commission ${formatPrice(data.platformCommission)}`}
              tone="emerald"
            />
          </div>

          <div className="mt-8 grid gap-6 xl:grid-cols-2">
            <ChartCard
              title="Monthly Sales & Revenue"
              subtitle="Paid orders and gross revenue, last 6 months"
            >
              <MonthlyBarChart
                data={data.monthly}
                bars={[
                  { key: "sales", name: "Orders" },
                  { key: "revenue", name: "Revenue (USD)" },
                ]}
              />
            </ChartCard>
            <ChartCard
              title="User Registrations"
              subtitle="New accounts per month"
            >
              <MonthlyLineChart
                data={data.monthly}
                lines={[{ key: "users", name: "New Users" }]}
              />
            </ChartCard>
          </div>

          <div className="mt-8 grid gap-6 xl:grid-cols-2">
            <ChartCard
              title="Product Category Distribution"
              subtitle="Approved products by category"
            >
              <CategoryPieChart data={data.categoryDistribution} />
            </ChartCard>
            <div className="pm-card min-w-0 overflow-hidden p-4 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="pm-heading text-lg font-bold">Recent Orders</h2>
                <Link
                  href="/dashboard/admin/orders"
                  className="text-sm font-semibold text-violet-700 hover:underline"
                >
                  View all
                </Link>
              </div>
              {data.recentOrders.length ? (
                <div className="mt-4 space-y-3">
                  {data.recentOrders.map((order) => (
                    <div
                      key={order._id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-violet-50 p-4"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold">
                          {order.buyerName} · {order.items.length} item(s)
                        </p>
                        <p className="mt-0.5 truncate text-sm text-slate-500">
                          {order.buyerEmail} · {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-bold text-violet-700">
                          {formatPrice(order.total)}
                        </p>
                        <StatusBadge status={order.status} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-slate-500">No orders yet.</p>
              )}
              <div className="mt-6 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2">
                <Link
                  href="/dashboard/admin/products"
                  className="pm-btn pm-btn-primary !py-3"
                >
                  <Clock3 size={17} /> Review Products ({data.pendingApprovals})
                </Link>
                <Link
                  href="/dashboard/admin/sellers"
                  className="pm-btn pm-btn-outline !py-3"
                >
                  <Store size={17} /> Seller Applications (
                  {data.pendingSellerApplications})
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </DashboardShell>
  );
}

export function AdminUsers() {
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const query = `/api/users/admin/all?role=${role}&page=${page}&limit=10${search ? `&q=${encodeURIComponent(search)}` : ""}`;
  const { data, meta, loading, error, reload } = useFetch(query);

  async function changeRole(user, nextRole) {
    if (nextRole === user.role) return;
    if (
      !(await confirmAction({
        title: `Change role to ${nextRole}?`,
        text: `${user.name} (${user.email}) will become a ${nextRole}.`,
      }))
    ) {
      reload();
      return;
    }
    try {
      await apiFetch(`/api/users/admin/${user._id}/role`, {
        method: "PATCH",
        body: { role: nextRole },
      });
      toast.success(`Role updated to ${nextRole}.`);
      reload();
    } catch (err) {
      toast.error(err.message);
      reload();
    }
  }

  async function toggleBlock(user) {
    const blocking = user.status !== "blocked";
    if (
      !(await confirmAction({
        title: blocking ? "Block this user?" : "Unblock this user?",
        text: blocking
          ? `${user.name} will lose access to purchasing, selling, uploading and all dashboard features.`
          : `${user.name} will regain full account access.`,
        confirmText: blocking ? "Yes, block" : "Yes, unblock",
        danger: blocking,
      }))
    )
      return;
    try {
      await apiFetch(
        `/api/users/admin/${user._id}/${blocking ? "block" : "unblock"}`,
        { method: "PATCH" },
      );
      toast.success(blocking ? "User blocked." : "User unblocked.");
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <DashboardShell
      role="admin"
      title="User Management"
      subtitle="View users, change roles within admin/seller/buyer, and block or unblock accounts."
    >
      <div className="mb-6 flex flex-wrap gap-3">
        <input
          className="pm-input !w-72"
          placeholder="Search name or email..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          className="pm-input !w-auto"
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by role"
        >
          <option value="all">All Roles</option>
          <option value="admin">Admin</option>
          <option value="seller">Seller</option>
          <option value="buyer">Buyer</option>
        </select>
      </div>

      {loading ? (
        <Spinner label="Loading users..." />
      ) : error ? (
        <EmptyState title="Could not load users" message={error} />
      ) : data.length ? (
        <>
          <div className="pm-card overflow-x-auto pm-scrollbar">
            <table className="pm-table min-w-[940px]">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Account Status</th>
                  <th>Registered</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.map((user) => (
                  <tr key={user._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <Avatar src={user.image} name={user.name} />
                        <span className="font-semibold">{user.name}</span>
                      </div>
                    </td>
                    <td>{user.email}</td>
                    <td>
                      <RoleBadge role={user.role} />
                    </td>
                    <td>
                      <StatusBadge status={user.status || "active"} />
                    </td>
                    <td>{formatDate(user.createdAt)}</td>
                    <td>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          className="pm-btn pm-btn-outline !px-3 !py-2 text-sm"
                          onClick={() => setSelected(user)}
                        >
                          <Eye size={15} /> Details
                        </button>
                        <select
                          className="pm-input !w-auto !py-2 text-sm"
                          value={user.role}
                          onChange={(e) => changeRole(user, e.target.value)}
                          aria-label={`Change role for ${user.name}`}
                        >
                          <option value="buyer">Buyer</option>
                          <option value="seller">Seller</option>
                          <option value="admin">Admin</option>
                        </select>
                        <button
                          className={`pm-btn !px-3 !py-2 text-sm ${user.status === "blocked" ? "pm-btn-outline text-emerald-600" : "pm-btn-ghost text-rose-600"}`}
                          onClick={() => toggleBlock(user)}
                        >
                          {user.status === "blocked" ? (
                            <>
                              <ShieldCheck size={15} /> Unblock
                            </>
                          ) : (
                            <>
                              <Ban size={15} /> Block
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={meta} onPage={setPage} />
        </>
      ) : (
        <EmptyState
          title="No users found"
          message="Try a different search or role filter."
        />
      )}

      <Modal
        open={Boolean(selected)}
        title="User Details"
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="space-y-3 text-[15px]">
            <div className="flex items-center gap-4">
              <Avatar
                src={selected.image}
                name={selected.name}
                size="h-16 w-16"
              />
              <div>
                <p className="pm-heading text-lg font-bold">{selected.name}</p>
                <p className="text-slate-500">{selected.email}</p>
              </div>
            </div>
            <p>
              <span className="text-slate-500">Role:</span>{" "}
              <RoleBadge role={selected.role} />
            </p>
            <p>
              <span className="text-slate-500">Status:</span>{" "}
              <StatusBadge status={selected.status || "active"} />
            </p>
            <p>
              <span className="text-slate-500">Phone:</span>{" "}
              {selected.phone || "—"}
            </p>
            <p>
              <span className="text-slate-500">Bio:</span> {selected.bio || "—"}
            </p>
            {selected.storeName && (
              <p>
                <span className="text-slate-500">Store:</span>{" "}
                {selected.storeName}
              </p>
            )}
            <p>
              <span className="text-slate-500">Registered:</span>{" "}
              {formatDate(selected.createdAt)}
            </p>
          </div>
        )}
      </Modal>
    </DashboardShell>
  );
}

export function AdminSellers() {
  const [status, setStatus] = useState("all");
  const { data, loading, error, reload } = useFetch(
    `/api/sellers/admin/all?status=${status}`,
  );
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState("");

  async function approve(application) {
    if (
      !(await confirmAction({
        title: "Approve this seller?",
        text: `${application.name}'s role will automatically change from Buyer to Seller.`,
      }))
    )
      return;
    try {
      await apiFetch(`/api/sellers/admin/${application._id}/approve`, {
        method: "PATCH",
      });
      toast.success("Seller approved. The user is now a Seller.");
      setSelected(null);
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function reject(application) {
    try {
      await apiFetch(`/api/sellers/admin/${application._id}/reject`, {
        method: "PATCH",
        body: { note },
      });
      toast.success("Seller application rejected.");
      setSelected(null);
      setNote("");
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <DashboardShell
      role="admin"
      title="Seller Applications"
      subtitle="Review store applications. Approval automatically upgrades the buyer to Seller."
    >
      <div className="mb-6">
        <select
          className="pm-input !w-auto"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="all">All Applications</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <Spinner label="Loading applications..." />
      ) : error ? (
        <EmptyState title="Could not load applications" message={error} />
      ) : data.length ? (
        <div className="pm-card overflow-x-auto pm-scrollbar">
          <table className="pm-table min-w-[900px]">
            <thead>
              <tr>
                <th>Applicant</th>
                <th>Store</th>
                <th>Applied</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.map((application) => (
                <tr key={application._id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <Avatar src={application.image} name={application.name} />
                      <div>
                        <p className="font-semibold">{application.name}</p>
                        <p className="text-sm text-slate-500">
                          {application.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <p className="font-medium">{application.storeName}</p>
                    <p className="max-w-[300px] truncate text-sm text-slate-500">
                      {application.storeDescription}
                    </p>
                  </td>
                  <td>{formatDate(application.createdAt)}</td>
                  <td>
                    <StatusBadge status={application.status} />
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <button
                        className="pm-btn pm-btn-outline !px-3 !py-2 text-sm"
                        onClick={() => setSelected(application)}
                      >
                        <Eye size={15} /> Review
                      </button>
                      {application.status === "pending" && (
                        <button
                          className="pm-btn pm-btn-primary !px-3 !py-2 text-sm"
                          onClick={() => approve(application)}
                        >
                          <CheckCircle2 size={15} /> Approve
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          title="No seller applications"
          message="Buyer applications to become sellers will appear here."
        />
      )}

      <Modal
        open={Boolean(selected)}
        title="Seller Application"
        onClose={() => setSelected(null)}
        wide
      >
        {selected && (
          <div className="space-y-3 text-[15px]">
            <p>
              <span className="text-slate-500">Applicant:</span>{" "}
              <strong>{selected.name}</strong> ({selected.email})
            </p>
            <p>
              <span className="text-slate-500">Store name:</span>{" "}
              <strong>{selected.storeName}</strong>
            </p>
            <p>
              <span className="text-slate-500">Store description:</span>{" "}
              {selected.storeDescription}
            </p>
            {selected.portfolio && (
              <p>
                <span className="text-slate-500">Portfolio:</span>{" "}
                <a
                  href={selected.portfolio}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-violet-700 hover:underline"
                >
                  {selected.portfolio}
                </a>
              </p>
            )}
            {selected.experience && (
              <p>
                <span className="text-slate-500">Experience:</span>{" "}
                {selected.experience}
              </p>
            )}
            {selected.productTypes && (
              <p>
                <span className="text-slate-500">Product types:</span>{" "}
                {selected.productTypes}
              </p>
            )}
            <p>
              <span className="text-slate-500">Status:</span>{" "}
              <StatusBadge status={selected.status} />
            </p>
            {selected.adminNote && (
              <p>
                <span className="text-slate-500">Admin note:</span>{" "}
                {selected.adminNote}
              </p>
            )}

            {selected.status === "pending" && (
              <div className="border-t border-violet-50 pt-5">
                <label className="pm-label" htmlFor="reject-note">
                  Rejection note (optional, shown to applicant)
                </label>
                <textarea
                  id="reject-note"
                  className="pm-input min-h-20"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Reason if rejecting..."
                />
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    className="pm-btn pm-btn-primary"
                    onClick={() => approve(selected)}
                  >
                    <CheckCircle2 size={17} /> Approve Seller
                  </button>
                  <button
                    className="pm-btn pm-btn-outline text-rose-600"
                    onClick={() => reject(selected)}
                  >
                    <XCircle size={17} /> Reject Application
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </DashboardShell>
  );
}

export function AdminProducts() {
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState("");
  const [categoryForm, setCategoryForm] = useState({
    name: "",
    description: "",
  });
  const query = `/api/products/admin/all?status=${status}&page=${page}&limit=10${search ? `&q=${encodeURIComponent(search)}` : ""}`;
  const { data, meta, loading, error, reload } = useFetch(query);

  async function moderate(product, action) {
    try {
      await apiFetch(`/api/products/${product._id}/${action}`, {
        method: "PATCH",
      });
      toast.success(
        `Product ${action === "approve" ? "approved" : "archived"}.`,
      );
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function reject() {
    if (!reason.trim()) return toast.error("A rejection reason is required.");
    try {
      await apiFetch(`/api/products/${rejecting._id}/reject`, {
        method: "PATCH",
        body: { reason },
      });
      toast.success("Product rejected. The seller can see the reason.");
      setRejecting(null);
      setReason("");
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function deleteProduct(product) {
    if (
      !(await confirmAction({
        title: "Delete this product?",
        text: `"${product.name}" will be permanently removed.`,
        confirmText: "Yes, delete",
        danger: true,
      }))
    )
      return;
    try {
      await apiFetch(`/api/products/${product._id}`, { method: "DELETE" });
      toast.success("Product deleted.");
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function createCategory(e) {
    e.preventDefault();
    if (!categoryForm.name.trim())
      return toast.error("Category name is required.");
    try {
      await apiFetch("/api/categories", { method: "POST", body: categoryForm });
      toast.success("Category created. Sellers can now choose it.");
      setCategoryForm({ name: "", description: "" });
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <DashboardShell
      role="admin"
      title="Product Management"
      subtitle="Approve, reject with a reason, archive or delete any product."
    >
      <div className="mb-6 flex flex-wrap gap-3">
        <input
          className="pm-input !w-72"
          placeholder="Search products..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          className="pm-input !w-auto"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by status"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {loading ? (
        <Spinner label="Loading products..." />
      ) : error ? (
        <EmptyState title="Could not load products" message={error} />
      ) : data.length ? (
        <>
          <div className="pm-card overflow-x-auto pm-scrollbar">
            <table className="pm-table min-w-[1000px]">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Seller</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={product.thumbnail}
                          alt=""
                          className="h-12 w-[72px] rounded-lg object-cover"
                        />
                        <span className="max-w-[260px] truncate font-semibold">
                          {product.name}
                        </span>
                      </div>
                    </td>
                    <td>{product.sellerName}</td>
                    <td>{product.category}</td>
                    <td className="font-semibold text-violet-700">
                      {formatPrice(effectivePrice(product))}
                    </td>
                    <td>
                      <StatusBadge status={product.status} />
                    </td>
                    <td>{formatDate(product.createdAt)}</td>
                    <td>
                      <div className="flex flex-wrap gap-1.5">
                        <Link
                          href={`/products/${product._id}`}
                          className="pm-btn pm-btn-outline !px-3 !py-2 text-sm"
                          aria-label="View product"
                        >
                          <Eye size={15} />
                        </Link>
                        {product.status !== "approved" && (
                          <button
                            className="pm-btn pm-btn-primary !px-3 !py-2 text-sm"
                            onClick={() => moderate(product, "approve")}
                          >
                            <CheckCircle2 size={15} /> Approve
                          </button>
                        )}
                        {product.status !== "rejected" && (
                          <button
                            className="pm-btn pm-btn-outline !px-3 !py-2 text-sm text-rose-600"
                            onClick={() => setRejecting(product)}
                          >
                            <XCircle size={15} /> Reject
                          </button>
                        )}
                        {product.status !== "archived" && (
                          <button
                            className="pm-btn pm-btn-outline !px-3 !py-2 text-sm"
                            onClick={() => moderate(product, "archive")}
                            aria-label="Archive product"
                          >
                            <Archive size={15} />
                          </button>
                        )}
                        <button
                          className="pm-btn pm-btn-ghost !px-3 !py-2 text-sm text-rose-600"
                          onClick={() => deleteProduct(product)}
                          aria-label="Delete product"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={meta} onPage={setPage} />
        </>
      ) : (
        <EmptyState
          title="No products found"
          message="Try a different status filter or search."
        />
      )}

      <form onSubmit={createCategory} className="pm-card mt-8 p-6">
        <h2 className="pm-heading flex items-center gap-2 text-lg font-bold">
          <PlusCircle size={20} className="text-violet-600" /> Add Category
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Active categories appear in the seller product form and marketplace
          filters.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_1.4fr_auto]">
          <input
            className="pm-input"
            placeholder="Category name"
            value={categoryForm.name}
            onChange={(e) =>
              setCategoryForm({ ...categoryForm, name: e.target.value })
            }
          />
          <input
            className="pm-input"
            placeholder="Short description"
            value={categoryForm.description}
            onChange={(e) =>
              setCategoryForm({ ...categoryForm, description: e.target.value })
            }
          />
          <button type="submit" className="pm-btn pm-btn-primary">
            Create Category
          </button>
        </div>
      </form>

      <Modal
        open={Boolean(rejecting)}
        title="Reject Product"
        onClose={() => setRejecting(null)}
      >
        {rejecting && (
          <div>
            <p className="text-slate-600">
              Rejecting <strong>{rejecting.name}</strong>. The reason is
              required and will be shown to the seller.
            </p>
            <label className="pm-label mt-5" htmlFor="reject-reason">
              Rejection reason *
            </label>
            <textarea
              id="reject-reason"
              className="pm-input min-h-28"
              placeholder="e.g. Preview images do not show the actual product. Please update and resubmit."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <div className="mt-5 flex gap-3">
              <button
                className="pm-btn bg-rose-600 text-white hover:bg-rose-700"
                onClick={reject}
              >
                <XCircle size={17} /> Reject Product
              </button>
              <button
                className="pm-btn pm-btn-outline"
                onClick={() => setRejecting(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardShell>
  );
}

export function AdminOrders() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const query = `/api/orders/admin/all?status=${status}&page=${page}&limit=10${search ? `&q=${encodeURIComponent(search)}` : ""}`;
  const { data, meta, loading, error } = useFetch(query);

  return (
    <DashboardShell
      role="admin"
      title="Order Management"
      subtitle="Monitor all orders. Unverified orders can never be manually marked as paid — payment status comes only from Stripe verification."
    >
      <div className="mb-6 flex flex-wrap gap-3">
        <input
          className="pm-input !w-80"
          placeholder="Search Order ID or buyer email..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          className="pm-input !w-auto"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by status"
        >
          <option value="all">All Statuses</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <Spinner label="Loading orders..." />
      ) : error ? (
        <EmptyState title="Could not load orders" message={error} />
      ) : data.length ? (
        <>
          <div className="pm-card overflow-x-auto pm-scrollbar">
            <table className="pm-table min-w-[940px]">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Buyer</th>
                  <th>Products</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Order Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.map((order) => (
                  <tr key={order._id}>
                    <td className="font-mono text-xs">
                      {order._id.slice(-8)}…
                    </td>
                    <td>
                      <p className="font-semibold">{order.buyerName}</p>
                      <p className="text-sm text-slate-500">
                        {order.buyerEmail}
                      </p>
                    </td>
                    <td className="max-w-[280px] truncate">
                      {order.items.map((i) => i.name).join(", ")}
                    </td>
                    <td className="font-bold text-violet-700">
                      {formatPrice(order.total)}
                    </td>
                    <td>
                      <StatusBadge status={order.status} />
                    </td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>
                      <button
                        className="pm-btn pm-btn-outline !px-3 !py-2 text-sm"
                        onClick={() => setSelected(order)}
                      >
                        <Eye size={15} /> Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={meta} onPage={setPage} />
        </>
      ) : (
        <EmptyState
          title="No orders found"
          message="Try a different search or status filter."
        />
      )}

      <Modal
        open={Boolean(selected)}
        title="Order Details"
        onClose={() => setSelected(null)}
        wide
      >
        {selected && (
          <div className="space-y-4 text-[15px]">
            <div className="grid gap-2 sm:grid-cols-2">
              <p>
                <span className="text-slate-500">Order ID:</span>{" "}
                <span className="break-all font-mono text-sm">
                  {selected._id}
                </span>
              </p>
              <p>
                <span className="text-slate-500">Buyer:</span>{" "}
                <strong>{selected.buyerName}</strong> ({selected.buyerEmail})
              </p>
              <p>
                <span className="text-slate-500">Status:</span>{" "}
                <StatusBadge status={selected.status} />
              </p>
              <p>
                <span className="text-slate-500">Payment:</span>{" "}
                <StatusBadge status={selected.paymentStatus} />
              </p>
              {selected.transactionId && (
                <p className="sm:col-span-2">
                  <span className="text-slate-500">Transaction:</span>{" "}
                  <span className="break-all font-mono text-sm">
                    {selected.transactionId}
                  </span>
                </p>
              )}
            </div>
            <div className="space-y-2">
              {selected.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between gap-3 rounded-xl border border-violet-50 px-4 py-3"
                >
                  <span className="min-w-0 truncate font-medium">
                    {item.name}{" "}
                    <span className="text-sm text-slate-400">
                      by {item.sellerName}
                    </span>
                  </span>
                  <span className="font-bold text-violet-700">
                    {formatPrice(item.price)}
                  </span>
                </div>
              ))}
            </div>
            <dl className="space-y-1.5 border-t border-violet-50 pt-3">
              <div className="flex justify-between">
                <dt className="text-slate-500">Subtotal</dt>
                <dd className="font-semibold">
                  {formatPrice(selected.subtotal)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Discount</dt>
                <dd className="font-semibold text-emerald-600">
                  -{formatPrice(selected.discount)}
                </dd>
              </div>
              <div className="flex justify-between text-lg">
                <dt className="font-bold">Total</dt>
                <dd className="font-extrabold text-violet-700">
                  {formatPrice(selected.total)}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>
    </DashboardShell>
  );
}

export function AdminPayments() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const query = `/api/payments/admin/all?status=${status}&page=${page}&limit=10${search ? `&q=${encodeURIComponent(search)}` : ""}`;
  const { data, meta, loading, error } = useFetch(query);

  return (
    <DashboardShell
      role="admin"
      title="Payment Management"
      subtitle="Gateway-verified transactions for support and auditing. Sensitive payment details are never stored or shown."
    >
      <div className="mb-6 flex flex-wrap gap-3">
        <input
          className="pm-input !w-80"
          placeholder="Search Transaction ID..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          className="pm-input !w-auto"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by status"
        >
          <option value="all">All Statuses</option>
          <option value="paid">Paid</option>
          <option value="failed">Failed</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      {loading ? (
        <Spinner label="Loading payments..." />
      ) : error ? (
        <EmptyState title="Could not load payments" message={error} />
      ) : data.length ? (
        <>
          <div className="pm-card overflow-x-auto pm-scrollbar">
            <table className="pm-table min-w-[1000px]">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Order ID</th>
                  <th>Buyer</th>
                  <th>Gateway</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Validated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.map((payment) => (
                  <tr key={payment._id}>
                    <td className="max-w-[180px] truncate font-mono text-xs">
                      {payment.transactionId}
                    </td>
                    <td className="font-mono text-xs">
                      {String(payment.orderId).slice(-8)}…
                    </td>
                    <td>
                      <p className="font-semibold">{payment.buyerName}</p>
                      <p className="text-sm text-slate-500">
                        {payment.buyerEmail}
                      </p>
                    </td>
                    <td>{payment.gateway}</td>
                    <td className="font-bold text-violet-700">
                      {formatPrice(payment.amount)}
                    </td>
                    <td>
                      <StatusBadge status={payment.status} />
                    </td>
                    <td>
                      {formatDate(payment.validatedAt || payment.createdAt)}
                    </td>
                    <td>
                      <button
                        className="pm-btn pm-btn-outline !px-3 !py-2 text-sm"
                        onClick={() => setSelected(payment)}
                      >
                        <Eye size={15} /> Validation
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={meta} onPage={setPage} />
        </>
      ) : (
        <EmptyState
          title="No payments found"
          message="Verified Stripe payments will appear here."
        />
      )}

      <Modal
        open={Boolean(selected)}
        title="Payment Validation Details"
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="space-y-3 text-[15px]">
            <p>
              <span className="text-slate-500">Transaction ID:</span>{" "}
              <span className="break-all font-mono text-sm">
                {selected.transactionId}
              </span>
            </p>
            <p>
              <span className="text-slate-500">Order ID:</span>{" "}
              <span className="break-all font-mono text-sm">
                {selected.orderId}
              </span>
            </p>
            <p>
              <span className="text-slate-500">Buyer:</span>{" "}
              <strong>{selected.buyerName}</strong> ({selected.buyerEmail})
            </p>
            <p>
              <span className="text-slate-500">Gateway:</span>{" "}
              {selected.gateway}
            </p>
            <p>
              <span className="text-slate-500">Amount:</span>{" "}
              <strong>
                {formatPrice(selected.amount)} {selected.currency}
              </strong>
            </p>
            <p>
              <span className="text-slate-500">Status:</span>{" "}
              <StatusBadge status={selected.status} />
            </p>
            <p>
              <span className="text-slate-500">Validated:</span>{" "}
              {formatDate(selected.validatedAt)}
            </p>
            {selected.validation && (
              <div className="rounded-xl bg-violet-50 p-4">
                <p className="font-semibold">Gateway validation</p>
                <p className="mt-1 text-sm text-slate-600">
                  Payment status: {selected.validation.paymentStatus}
                </p>
                <p className="text-sm text-slate-600">
                  Customer email: {selected.validation.customerEmail}
                </p>
                <p className="text-sm text-slate-600">
                  Mode: {selected.validation.mode}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </DashboardShell>
  );
}

export function AdminReviews() {
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [removing, setRemoving] = useState(null);
  const [reason, setReason] = useState("");
  const query = `/api/reviews/admin/all?status=${status}&page=${page}&limit=10`;
  const { data, meta, loading, error, reload } = useFetch(query);

  async function removeReview() {
    if (!reason.trim()) return toast.error("A moderation reason is required.");
    try {
      await apiFetch(`/api/reviews/${removing._id}`, {
        method: "DELETE",
        body: { reason },
      });
      toast.success("Review removed.");
      setRemoving(null);
      setReason("");
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <DashboardShell
      role="admin"
      title="Review Management"
      subtitle="Moderate customer reviews. Removing a review requires a reason."
    >
      <div className="mb-6">
        <select
          className="pm-input !w-auto"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by status"
        >
          <option value="all">All Reviews</option>
          <option value="active">Active</option>
          <option value="removed">Removed</option>
        </select>
      </div>

      {loading ? (
        <Spinner label="Loading reviews..." />
      ) : error ? (
        <EmptyState title="Could not load reviews" message={error} />
      ) : data.length ? (
        <>
          <div className="pm-card overflow-x-auto pm-scrollbar">
            <table className="pm-table min-w-[960px]">
              <thead>
                <tr>
                  <th>Reviewer</th>
                  <th>Product</th>
                  <th>Rating</th>
                  <th>Comment</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.map((review) => (
                  <tr key={review._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <Avatar
                          src={review.reviewerImage}
                          name={review.reviewerName}
                        />
                        <span className="font-semibold">
                          {review.reviewerName}
                        </span>
                      </div>
                    </td>
                    <td>
                      <Link
                        href={`/products/${review.productId}`}
                        className="font-medium hover:text-violet-700"
                      >
                        {review.productName}
                      </Link>
                    </td>
                    <td>
                      <Stars value={review.rating} size={14} />
                    </td>
                    <td className="max-w-[320px]">
                      <p className="line-clamp-2 text-slate-600">
                        {review.comment}
                      </p>
                      {review.moderationReason && (
                        <p className="mt-1 text-xs text-rose-600">
                          Moderation: {review.moderationReason}
                        </p>
                      )}
                    </td>
                    <td>{formatDate(review.createdAt)}</td>
                    <td>
                      <StatusBadge status={review.status} />
                    </td>
                    <td>
                      {review.status === "active" ? (
                        <button
                          className="pm-btn pm-btn-ghost !px-3 !py-2 text-sm text-rose-600"
                          onClick={() => setRemoving(review)}
                        >
                          <Trash2 size={15} /> Remove
                        </button>
                      ) : (
                        <span className="text-sm text-slate-400">Removed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={meta} onPage={setPage} />
        </>
      ) : (
        <EmptyState
          title="No reviews found"
          message="Customer reviews will appear here for moderation."
        />
      )}

      <Modal
        open={Boolean(removing)}
        title="Remove Review"
        onClose={() => setRemoving(null)}
      >
        {removing && (
          <div>
            <p className="text-slate-600">
              Removing {removing.reviewerName}&apos;s review on{" "}
              <strong>{removing.productName}</strong>. A moderation reason is
              required.
            </p>
            <label className="pm-label mt-5" htmlFor="moderation-reason">
              Moderation reason *
            </label>
            <textarea
              id="moderation-reason"
              className="pm-input min-h-24"
              placeholder="e.g. Contains abusive language / spam links."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <div className="mt-5 flex gap-3">
              <button
                className="pm-btn bg-rose-600 text-white hover:bg-rose-700"
                onClick={removeReview}
              >
                <Trash2 size={17} /> Remove Review
              </button>
              <button
                className="pm-btn pm-btn-outline"
                onClick={() => setRemoving(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardShell>
  );
}
