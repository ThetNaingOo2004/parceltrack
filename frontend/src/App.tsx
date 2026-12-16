
import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Loader2,
  MapPin,
  Package,
  Plus,
  RefreshCw,
  Search,
  Truck,
  X,
} from "lucide-react";

import api from "./services/api";
import type {
  Parcel,
  ParcelCreate,
  ParcelListResponse,
  ParcelStatus,
} from "./types/parcel";

const PAGE_SIZE = 8;

const statuses: ParcelStatus[] = [
  "PENDING",
  "PACKED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

const statusStyles: Record<ParcelStatus, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  PACKED: "bg-blue-100 text-blue-700",
  SHIPPED: "bg-violet-100 text-violet-700",
  DELIVERED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-red-100 text-red-700",
};

const nextStatus: Partial<Record<ParcelStatus, ParcelStatus>> = {
  PENDING: "PACKED",
  PACKED: "SHIPPED",
  SHIPPED: "DELIVERED",
};

const emptyForm: ParcelCreate = {
  tracking_number: "",
  sender_name: "",
  receiver_name: "",
  destination: "",
};

function getErrorMessage(error: unknown): string {
  const err = error as {
    response?: {
      data?: {
        detail?: string | { msg?: string }[];
      };
    };
    message?: string;
  };

  const detail = err.response?.data?.detail;

  if (typeof detail === "string") return detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg || "Validation error").join(", ");
  }

  return err.message || "Something went wrong. Please try again.";
}

function formatDate(date: string): string {
  return new Date(date).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatusBadge({ status }: { status: ParcelStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[status]}`}
    >
      <span className="mr-2 h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

function App() {
  const [parcels, setParcels] = useState<Parcel[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [form, setForm] = useState<ParcelCreate>(emptyForm);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchParcels = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params: Record<string, string | number> = {
        page,
        limit: PAGE_SIZE,
      };

      if (filter !== "ALL") {
        params.status = filter;
      }

      const response = await api.get<ParcelListResponse>("/parcels", {
        params,
      });

      setParcels(response.data.items);
      setTotal(response.data.total);
      setTotalPages(Math.max(1, response.data.total_pages));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, filter]);

  useEffect(() => {
    void fetchParcels();
  }, [fetchParcels]);

  const showSuccess = (message: string) => {
    setSuccess(message);
    setError("");
  };

  const handleFilterChange = (value: string) => {
    setFilter(value);
    setPage(1);
  };

  const handleCreateParcel = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      await api.post<Parcel>("/parcels", {
        tracking_number: form.tracking_number.trim(),
        sender_name: form.sender_name.trim(),
        receiver_name: form.receiver_name.trim(),
        destination: form.destination.trim(),
      });

      setForm(emptyForm);
      setShowCreateModal(false);
      setFilter("ALL");
      setSearch("");

      if (page === 1 && filter === "ALL") {
        await fetchParcels();
      } else {
        setPage(1);
      }

      showSuccess("Parcel created successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusUpdate = async (
    parcel: Parcel,
    newStatus: ParcelStatus,
  ) => {
    const action = newStatus === "CANCELLED" ? "cancel" : "update";

    if (!window.confirm(`Are you sure you want to ${action} this parcel?`)) {
      return;
    }

    setUpdatingId(parcel.id);
    setError("");
    setSuccess("");

    try {
      await api.patch(`/parcels/${parcel.id}/status`, {
        status: newStatus,
      });

      showSuccess(
        `Parcel ${parcel.tracking_number} updated to ${newStatus}.`,
      );

      await fetchParcels();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredParcels = parcels.filter((parcel) => {
    const query = search.toLowerCase();

    return (
      parcel.tracking_number.toLowerCase().includes(query) ||
      parcel.sender_name.toLowerCase().includes(query) ||
      parcel.receiver_name.toLowerCase().includes(query) ||
      parcel.destination.toLowerCase().includes(query)
    );
  });

  const pendingCount = parcels.filter(
    (parcel) => parcel.status === "PENDING",
  ).length;

  const inTransitCount = parcels.filter(
    (parcel) => parcel.status === "SHIPPED",
  ).length;

  const deliveredCount = parcels.filter(
    (parcel) => parcel.status === "DELIVERED",
  ).length;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white">
              <Package size={23} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                ParcelTrack
              </h1>
              <p className="text-xs text-slate-500">
                Parcel Management System
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setError("");
              setSuccess("");
              setShowCreateModal(true);
            }}
            className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            <Plus size={18} />
            <span className="hidden sm:inline">Create Parcel</span>
            <span className="sm:hidden">Create</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
        {/* Page heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-1 text-sm font-medium text-slate-500">
              Overview
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Parcel Dashboard
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Manage, monitor, and track your parcels in one place.
            </p>
          </div>

          <button
            onClick={() => void fetchParcels()}
            disabled={loading}
            className="flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Notifications */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <X size={18} className="mt-0.5 shrink-0" />
            <span>{error}</span>
            <button
              onClick={() => setError("")}
              className="ml-auto"
              aria-label="Dismiss error"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <CheckCircle2 size={18} />
            <span>{success}</span>
            <button
              onClick={() => setSuccess("")}
              className="ml-auto"
              aria-label="Dismiss success"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Parcels"
            value={total}
            icon={<Package size={21} />}
            description="Matching current status filter"
          />

          <StatCard
            title="Pending"
            value={pendingCount}
            icon={<Clock3 size={21} />}
            description="On this page"
          />

          <StatCard
            title="In Transit"
            value={inTransitCount}
            icon={<Truck size={21} />}
            description="On this page"
          />

          <StatCard
            title="Delivered"
            value={deliveredCount}
            icon={<CheckCircle2 size={21} />}
            description="On this page"
          />
        </div>

        {/* Parcel list */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Parcel Records
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                View and manage your parcel deliveries.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search parcels..."
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100 sm:w-56"
                />
              </div>

              <select
                value={filter}
                onChange={(event) => handleFilterChange(event.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-slate-400"
              >
                <option value="ALL">All statuses</option>
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-4">Tracking Number</th>
                  <th className="px-6 py-4">Sender / Receiver</th>
                  <th className="px-6 py-4">Destination</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Created</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center">
                      <Loader2
                        size={27}
                        className="mx-auto animate-spin text-slate-500"
                      />
                      <p className="mt-3 text-sm text-slate-500">
                        Loading parcels...
                      </p>
                    </td>
                  </tr>
                ) : filteredParcels.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center">
                      <Package
                        size={32}
                        className="mx-auto text-slate-300"
                      />
                      <p className="mt-3 font-semibold text-slate-700">
                        No parcels found
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Try another search or create a new parcel.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredParcels.map((parcel) => (
                    <tr
                      key={parcel.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-6 py-5">
                        <span className="font-semibold text-slate-900">
                          {parcel.tracking_number}
                        </span>
                        <p className="mt-1 text-xs text-slate-400">
                          ID: {parcel.id.slice(0, 8)}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <p className="text-sm font-medium text-slate-800">
                          {parcel.sender_name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          To: {parcel.receiver_name}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <MapPin size={15} className="text-slate-400" />
                          {parcel.destination}
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <StatusBadge status={parcel.status} />
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-500">
                        {formatDate(parcel.created_at)}
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          {nextStatus[parcel.status] && (
                            <button
                              disabled={updatingId === parcel.id}
                              onClick={() =>
                                void handleStatusUpdate(
                                  parcel,
                                  nextStatus[parcel.status]!,
                                )
                              }
                              className="whitespace-nowrap rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-700 disabled:opacity-50"
                            >
                              {updatingId === parcel.id
                                ? "Updating..."
                                : `Move to ${nextStatus[parcel.status]}`}
                            </button>
                          )}

                          {(parcel.status === "PENDING" ||
                            parcel.status === "PACKED") && (
                            <button
                              disabled={updatingId === parcel.id}
                              onClick={() =>
                                void handleStatusUpdate(parcel, "CANCELLED")
                              }
                              className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                            >
                              Cancel
                            </button>
                          )}

                          {(parcel.status === "DELIVERED" ||
                            parcel.status === "CANCELLED") && (
                            <span className="text-xs text-slate-400">
                              Final status
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col justify-between gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
            <p className="text-sm text-slate-500">
              Showing page <strong>{page}</strong> of{" "}
              <strong>{totalPages}</strong> · {total} parcels
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || loading}
                className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft size={16} />
                Previous
              </button>

              <button
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={page >= totalPages || loading}
                className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </section>

        <p className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400">
          <Activity size={14} />
          ParcelTrack Management System
        </p>
      </main>

      {/* Create Parcel Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !submitting) {
              setShowCreateModal(false);
            }
          }}
        >
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Create New Parcel
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the parcel information below.
                </p>
              </div>

              <button
                disabled={submitting}
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateParcel} className="space-y-4">
              <FormField label="Tracking Number">
                <input
                  required
                  maxLength={100}
                  value={form.tracking_number}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      tracking_number: event.target.value,
                    })
                  }
                  placeholder="e.g. PKG-2026-001"
                  className="form-input"
                />
              </FormField>

              <FormField label="Sender Name">
                <input
                  required
                  maxLength={150}
                  value={form.sender_name}
                  onChange={(event) =>
                    setForm({ ...form, sender_name: event.target.value })
                  }
                  placeholder="Enter sender name"
                  className="form-input"
                />
              </FormField>

              <FormField label="Receiver Name">
                <input
                  required
                  maxLength={150}
                  value={form.receiver_name}
                  onChange={(event) =>
                    setForm({ ...form, receiver_name: event.target.value })
                  }
                  placeholder="Enter receiver name"
                  className="form-input"
                />
              </FormField>

              <FormField label="Destination">
                <input
                  required
                  maxLength={255}
                  value={form.destination}
                  onChange={(event) =>
                    setForm({ ...form, destination: event.target.value })
                  }
                  placeholder="Enter delivery destination"
                  className="form-input"
                />
              </FormField>

              <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
                New parcels are automatically assigned the{" "}
                <strong className="text-amber-700">PENDING</strong> status.
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      Create Parcel
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  description,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className="rounded-xl bg-slate-100 p-2.5 text-slate-700">
          {icon}
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
        {value.toLocaleString()}
      </p>

      <p className="mt-1 text-xs text-slate-400">{description}</p>
    </div>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </span>
      {children}
    </label>
  );
}

export default App;
