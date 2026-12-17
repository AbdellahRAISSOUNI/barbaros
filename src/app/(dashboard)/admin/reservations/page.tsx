'use client';

import { useState, useEffect } from 'react';
import { FaCalendarAlt, FaPhone, FaEye, FaEyeSlash, FaTrash, FaFilter, FaBell, FaSearch, FaCheckCircle, FaTimesCircle, FaClock, FaUser, FaUsers } from 'react-icons/fa';
import { HiCalendarDays, HiPhone, HiEye, HiEyeSlash, HiTrash, HiMagnifyingGlass, HiCheckCircle, HiXCircle, HiClock, HiUser, HiUserGroup, HiBell, HiChatBubbleLeftRight } from 'react-icons/hi2';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import LoadingAnimation from '@/components/ui/LoadingAnimation';
import { Phone, Check, Clock, MoreHorizontal, Bell, Search } from 'lucide-react';
import { PageHeader, Rise, Btn, StatStrip, Pill, Loading, ease } from '@/components/dash/ui';

interface Reservation {
  _id: string;
  displayName: string;
  contactInfo: string;
  formattedDateTime: string;
  preferredDate: string;
  preferredTime: string;
  status: 'pending' | 'contacted' | 'confirmed' | 'cancelled' | 'completed';
  isRead: boolean;
  source: 'guest' | 'client_account';
  notes?: string;
  adminNotes?: string;
  createdAt: string;
  contactedAt?: string;
  contactedBy?: { name: string; email: string };
  clientId?: { firstName: string; lastName: string; email: string; phoneNumber: string };
  guestName?: string;
  guestPhone?: string;
}

interface ReservationStats {
  overview: {
    total: number;
    unread: number;
    pending: number;
    contacted: number;
    confirmed: number;
    cancelled: number;
    completed: number;
    today: number;
    upcoming: number;
    recent24h: number;
  };
}

export default function AdminReservationsPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [stats, setStats] = useState<ReservationStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedSource, setSelectedSource] = useState<string>('all');
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    contacted: 'bg-blue-100 text-blue-800 border-blue-200',
    confirmed: 'bg-green-100 text-green-800 border-green-200',
    cancelled: 'bg-red-100 text-red-800 border-red-200',
    completed: 'bg-gray-100 text-gray-800 border-gray-200'
  };

  const statusIcons = {
    pending: HiClock,
    contacted: HiPhone,
    confirmed: HiCheckCircle,
    cancelled: HiXCircle,
    completed: HiCheckCircle
  };

  useEffect(() => {
    fetchReservations();
    fetchStats();
    
    // Poll for new reservations every 30 seconds
    const interval = setInterval(() => {
      fetchStats();
    }, 30000);
    
    return () => clearInterval(interval);
  }, [selectedStatus, selectedSource, showUnreadOnly]);

  const fetchReservations = async () => {
    try {
      const params = new URLSearchParams();
      if (selectedStatus !== 'all') params.append('status', selectedStatus);
      if (selectedSource !== 'all') params.append('source', selectedSource);
      if (showUnreadOnly) params.append('isRead', 'false');
      
      const response = await fetch(`/api/reservations?${params.toString()}`);
      const data = await response.json();
      
      if (response.ok) {
        setReservations(data.reservations);
      } else {
        toast.error('Failed to fetch reservations');
      }
    } catch (error) {
      console.error('Error fetching reservations:', error);
      toast.error('Failed to fetch reservations');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/reservations/stats');
      const data = await response.json();
      
      if (response.ok) {
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const updateReservationStatus = async (id: string, action: string, newStatus?: string) => {
    try {
      const body: any = { action };
      if (newStatus) body.status = newStatus;
      
      const response = await fetch(`/api/reservations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      
      if (response.ok) {
        fetchReservations();
        fetchStats();
        toast.success(
          action === 'mark_read' ? 'Marked as read' :
          action === 'mark_unread' ? 'Marked as unread' :
          `Reservation ${newStatus === 'contacted' ? 'marked as contacted' : 
            newStatus === 'confirmed' ? 'confirmed' : 
            newStatus === 'completed' ? 'completed' : 
            newStatus === 'cancelled' ? 'cancelled' : 
            `updated to ${newStatus}`} and marked as read`
        );
      } else {
        toast.error('Failed to update reservation');
      }
    } catch (error) {
      console.error('Error updating reservation:', error);
      toast.error('Failed to update reservation');
    }
  };

  const fixUnreadReservations = async () => {
    try {
      const response = await fetch('/api/reservations/fix-unread', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        const data = await response.json();
        fetchReservations();
        fetchStats();
        toast.success(`Fixed ${data.details.updated} processed reservations that were incorrectly marked as unread`);
      } else {
        toast.error('Failed to fix unread reservations');
      }
    } catch (error) {
      console.error('Error fixing unread reservations:', error);
      toast.error('Failed to fix unread reservations');
    }
  };

  const deleteReservation = async (id: string) => {
    if (!confirm('Are you sure you want to delete this reservation?')) return;
    
    try {
      const response = await fetch(`/api/reservations/${id}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        fetchReservations();
        fetchStats();
        toast.success('Reservation deleted');
      } else {
        toast.error('Failed to delete reservation');
      }
    } catch (error) {
      console.error('Error deleting reservation:', error);
      toast.error('Failed to delete reservation');
    }
  };

  const filteredReservations = reservations.filter(reservation => {
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      return (
        reservation.displayName.toLowerCase().includes(search) ||
        reservation.contactInfo.toLowerCase().includes(search) ||
        reservation.formattedDateTime.toLowerCase().includes(search)
      );
    }
    return true;
  });

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const ReservationCard = ({ reservation }: { reservation: Reservation }) => {
    const isNew = !reservation.isRead && reservation.status === 'pending';
    const d = new Date(reservation.preferredDate);
    const tone = ({ pending: 'brass', contacted: 'neutral', confirmed: 'green', cancelled: 'blood', completed: 'dark' } as const)[reservation.status];
    const next = reservation.status === 'pending'
      ? { label: 'Mark contacted', to: 'contacted', icon: Phone }
      : reservation.status === 'contacted'
      ? { label: 'Confirm', to: 'confirmed', icon: Check }
      : reservation.status === 'confirmed'
      ? { label: 'Complete', to: 'completed', icon: Check }
      : null;
    return (
      <motion.li
        layout
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5, ease }}
        className={`group relative flex flex-col gap-4 border-b border-[#EFE9DE] px-6 py-5 last:border-0 sm:flex-row sm:items-center sm:gap-6 ${isNew ? 'bg-[#FBF6EC]' : 'hover:bg-white'}`}
      >
        {isNew && <span className="absolute left-0 top-5 bottom-5 w-[2px] rounded-full bg-[#B08D57]" />}
        <div className="flex items-center gap-4 sm:w-[300px] sm:shrink-0">
          <div className="w-12 shrink-0 text-center">
            <div className="num font-semibold tracking-[-0.02em] text-[26px] leading-none text-[var(--ink)]">{isNaN(d.getTime()) ? '-' : d.getDate()}</div>
            <div className="mt-1 text-[10.5px] uppercase tracking-[.18em] text-[#857B6E]">{isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-GB', { month: 'short' })}</div>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-[15px] font-medium text-[var(--ink)]">{reservation.displayName}</span>
              {isNew && <span className="text-[10px] uppercase tracking-[.2em] text-[var(--mute)]">New</span>}
            </div>
            <div className="num mt-1 flex items-center gap-1.5 text-[12.5px] text-[#857B6E]">
              <Clock className="h-3.5 w-3.5" strokeWidth={1.7} /> {reservation.preferredTime}
              <span className="text-[#D8CEBF]">·</span> {reservation.source === 'guest' ? 'Guest' : 'Member'}
            </div>
          </div>
        </div>
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="num flex items-center gap-1.5 text-[13px] text-[var(--ink-2)]"><Phone className="h-3.5 w-3.5 text-[#ADA394]" strokeWidth={1.7} /> {reservation.contactInfo}</div>
          {reservation.notes && <p className="truncate text-[13px] italic text-[#857B6E]">&ldquo;{reservation.notes}&rdquo;</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Pill tone={tone}>{reservation.status}</Pill>
          {next && (
            <button
              onClick={() => updateReservationStatus(reservation._id, 'update_status', next.to)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--forest)] px-4 text-[12.5px] font-medium text-[#F7F4EE] transition hover:bg-[var(--forest-dark)]"
            >
              <next.icon className="h-3.5 w-3.5" strokeWidth={2} /> {next.label}
            </button>
          )}
          {['pending', 'contacted'].includes(reservation.status) && (
            <button
              onClick={() => updateReservationStatus(reservation._id, 'update_status', 'cancelled')}
              className="inline-flex h-9 items-center rounded-full px-3 text-[12.5px] font-medium text-[#7A1F1F] ring-1 ring-[#EED3CF] transition hover:bg-[#F5E2E0]"
            >
              Cancel
            </button>
          )}
          <button
            onClick={() => { setSelectedReservation(reservation); setShowDetailsModal(true); }}
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#857B6E] ring-1 ring-[rgba(60,60,67,.14)] transition hover:text-[var(--ink)]"
            title="Details"
          >
            <MoreHorizontal className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>
      </motion.li>
    );
  };

  if (loading) return <Loading label="Loading bookings" />;

  const tabs = [
    { key: 'all', label: 'All', n: stats?.overview.total },
    { key: 'pending', label: 'Waiting', n: stats?.overview.pending },
    { key: 'contacted', label: 'Contacted', n: stats?.overview.contacted },
    { key: 'confirmed', label: 'Confirmed', n: stats?.overview.confirmed },
    { key: 'completed', label: 'Done', n: stats?.overview.completed },
  ];

  return (
    <div className="space-y-5">
      <div>
        <PageHeader
          eyebrow="Today"
          title={<>Bookings, <em className="text-[var(--clay)]">in order.</em></>}
          lede="Requests from the site and the app land here. Call, confirm, then mark them done after the visit."
          actions={stats && stats.overview.unread > 0 ? (
            <Btn variant="light" icon={Bell} onClick={fixUnreadReservations}>{stats.overview.unread} new requests</Btn>
          ) : undefined}
        />

        {stats && (
          <Rise i={1}>
            <StatStrip
              items={[
                { label: 'Today', value: stats.overview.today, note: 'booked for today' },
                { label: 'Waiting', value: stats.overview.pending, note: 'need a call', tone: 'down' },
                { label: 'Confirmed', value: stats.overview.confirmed, note: 'on the calendar', tone: 'up' },
                { label: 'Upcoming', value: stats.overview.upcoming, note: `${stats.overview.total} all time` },
              ]}
            />
          </Rise>
        )}

        <Rise i={2} className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-1 overflow-x-auto px-1">
            <div className="inline-flex rounded-full bg-[#EFE9DE] p-1">
              {tabs.map((t) => (
                <button key={t.key} onClick={() => setSelectedStatus(t.key)} className="relative h-8 whitespace-nowrap rounded-full px-3.5 text-[12.5px] font-medium">
                  {selectedStatus === t.key && <motion.span layoutId="res-tab" className="absolute inset-0 rounded-full bg-white shadow-[0_1px_2px_rgba(28,21,18,.08)]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                  <span className={`relative ${selectedStatus === t.key ? 'text-[var(--ink)]' : 'text-[#857B6E]'}`}>
                    {t.label}{t.n !== undefined && <span className="num ml-1.5 text-[#ADA394]">{t.n}</span>}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={selectedSource}
              onChange={(e) => setSelectedSource(e.target.value)}
              className="h-10 rounded-full bg-white px-4 text-[13px] text-[var(--ink)] ring-1 ring-[rgba(60,60,67,.14)] outline-none"
            >
              <option value="all">All sources</option>
              <option value="guest">Guests</option>
              <option value="client_account">Members</option>
            </select>
            <button
              onClick={() => setShowUnreadOnly(!showUnreadOnly)}
              className={`h-10 rounded-full px-4 text-[13px] ring-1 transition ${showUnreadOnly ? 'bg-[var(--forest)] text-[#F7F4EE] ring-[var(--forest)]' : 'bg-white text-[var(--ink-2)] ring-[rgba(60,60,67,.14)]'}`}
            >
              Unread
            </button>
            <label className="flex h-10 w-full items-center gap-2 rounded-full bg-white px-4 ring-1 ring-[rgba(60,60,67,.14)] lg:w-60">
              <Search className="h-4 w-4 text-[#ADA394]" strokeWidth={1.7} />
              <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Name, phone or date" className="w-full bg-transparent text-[13px] outline-none placeholder:text-[#ADA394]" />
            </label>
          </div>
        </Rise>

        <Rise i={3} className="panel mt-5 overflow-hidden">
          {filteredReservations.length > 0 ? (
            <ul>
              <AnimatePresence initial={false}>
                {filteredReservations.map((r) => <ReservationCard key={r._id} reservation={r} />)}
              </AnimatePresence>
            </ul>
          ) : (
            <div className="px-6 py-16 text-center">
              <div className="font-semibold tracking-[-0.02em] text-[22px] text-[var(--ink)]">Nothing here.</div>
              <p className="mt-1 text-[13.5px] text-[#857B6E]">No bookings match these filters.</p>
            </div>
          )}
        </Rise>

        {/* Details Modal */}
        {showDetailsModal && selectedReservation && (
          <div 
            className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowDetailsModal(false);
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden relative"
            >
              {/* Header */}
              <div className="p-5 border-b border-gray-200 flex justify-between items-center">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-xl bg-gray-100">
                    <HiCalendarDays className="h-5 w-5 text-gray-700" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">Reservation Details</h2>
                    <p className="text-sm text-gray-500">View complete reservation information</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="p-1.5 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  <HiXCircle className="h-5 w-5 text-gray-500 hover:text-gray-700" />
                </button>
              </div>

              {/* Content */}
              <div className="p-5 space-y-5">
                {/* Main Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-500">Name</label>
                    <div className="flex items-center gap-2 text-gray-900">
                      <HiUser className="h-4 w-4 text-gray-500" />
                      <p className="text-sm font-medium">{selectedReservation.displayName}</p>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-500">Contact</label>
                    <div className="flex items-center gap-2 text-gray-900">
                      <HiPhone className="h-4 w-4 text-gray-500" />
                      <p className="text-sm font-medium">{selectedReservation.contactInfo}</p>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-500">Date & Time</label>
                    <div className="flex items-center gap-2 text-gray-900">
                      <HiCalendarDays className="h-4 w-4 text-gray-500" />
                      <p className="text-sm font-medium">{selectedReservation.formattedDateTime}</p>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-500">Source</label>
                    <div className="flex items-center gap-2 text-gray-900">
                      {selectedReservation.source === 'guest' ? 
                        <HiUser className="h-4 w-4 text-gray-500" /> : 
                        <HiUserGroup className="h-4 w-4 text-gray-500" />
                      }
                      <p className="text-sm font-medium capitalize">{selectedReservation.source.replace('_', ' ')}</p>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-500">Status</label>
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium border ${statusColors[selectedReservation.status]}`}>
                        {statusIcons[selectedReservation.status]({ className: "h-4 w-4" })}
                        {selectedReservation.status.charAt(0).toUpperCase() + selectedReservation.status.slice(1)}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-500">Created</label>
                    <div className="flex items-center gap-2 text-gray-900">
                      <HiClock className="h-4 w-4 text-gray-500" />
                      <p className="text-sm font-medium">{new Date(selectedReservation.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                {/* Notes */}
                {selectedReservation.notes && (
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-500">Notes</label>
                    <div className="flex items-start gap-2 p-3 bg-gray-50 rounded-xl border border-gray-100">
                      <HiChatBubbleLeftRight className="h-4 w-4 text-gray-500 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-gray-700">{selectedReservation.notes}</p>
                    </div>
                  </div>
                )}

                {/* Contact History */}
                {selectedReservation.contactedAt && (
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-500">Contact History</label>
                    <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-xl border border-blue-100">
                      <HiPhone className="h-4 w-4 text-blue-500" />
                      <div>
                        <p className="text-sm font-medium text-blue-900">
                          Contacted on {new Date(selectedReservation.contactedAt).toLocaleString()}
                        </p>
                        {selectedReservation.contactedBy && (
                          <p className="text-xs text-blue-700">
                            by {selectedReservation.contactedBy.name}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="p-5 border-t border-gray-200 flex justify-end gap-2.5">
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="px-3 py-1.5 text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors font-medium text-sm"
                >
                  Close
                </button>
                {selectedReservation.status === 'pending' && (
                  <button
                    onClick={() => {
                      updateReservationStatus(selectedReservation._id, 'update_status', 'contacted');
                      setShowDetailsModal(false);
                    }}
                    className="px-3 py-1.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:shadow-md hover:from-blue-700 hover:to-blue-800 transition-all font-medium text-sm flex items-center gap-1.5"
                  >
                    <HiPhone className="h-3.5 w-3.5" />
                    Mark Contacted
                  </button>
                )}
                {selectedReservation.status === 'contacted' && (
                  <button
                    onClick={() => {
                      updateReservationStatus(selectedReservation._id, 'update_status', 'confirmed');
                      setShowDetailsModal(false);
                    }}
                    className="px-3 py-1.5 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:shadow-md hover:from-green-700 hover:to-green-800 transition-all font-medium text-sm flex items-center gap-1.5"
                  >
                    <HiCheckCircle className="h-3.5 w-3.5" />
                    Confirm
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
} 