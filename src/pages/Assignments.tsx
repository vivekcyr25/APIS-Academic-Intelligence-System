import { useState, useEffect, useMemo } from 'react';
import {
  Layers,
  Clock,
  Flag,
  CheckCircle2,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  Target,
  ClipboardList,
} from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/SkeletonLoader';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../services/firebase/config';
import { cn } from '../lib/utils';
import {
  collection,
  query,
  onSnapshot,
  orderBy,
  addDoc,
  updateDoc,
  doc,
  Timestamp,
  deleteDoc,
} from 'firebase/firestore';
import { toast } from 'react-hot-toast';
import type { AssignmentRecord } from '../types/academic';

type StatusFilter = 'all' | 'pending' | 'completed';

const Assignments = () => {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState<AssignmentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    deadline: '',
    priority: 'medium' as AssignmentRecord['priority'],
    faculty: '',
  });

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    setError(null);
    const q = query(collection(db, 'users', user.id, 'assignment'), orderBy('deadline', 'asc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        })) as AssignmentRecord[];
        setAssignments(data);
        setLoading(false);
      },
      () => {
        setError('Could not load assignments. Check your connection and try again.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const handleAddAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      await addDoc(collection(db, 'users', user.id, 'assignment'), {
        ...formData,
        userId: user.id,
        status: 'pending',
        deadline: Timestamp.fromDate(new Date(formData.deadline)),
        marks: 0,
        maxMarks: 100,
      });
      setIsAddModalOpen(false);
      setFormData({ title: '', subject: '', deadline: '', priority: 'medium', faculty: '' });
      toast.success('Assignment added');
    } catch {
      toast.error('Failed to add assignment');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (id: string, currentStatus: string) => {
    if (!user) return;
    const newStatus = currentStatus === 'pending' ? 'submitted' : 'pending';
    try {
      await updateDoc(doc(db, 'users', user.id, 'assignment', id), {
        status: newStatus,
      });
      toast.success(newStatus === 'submitted' ? 'Marked complete' : 'Reopened');
    } catch {
      toast.error('Update failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'users', user.id, 'assignment', id));
      toast.success('Assignment removed');
    } catch {
      toast.error('Delete failed');
    }
  };

  const pending = assignments.filter((a) => a.status === 'pending');
  const critical = pending.filter((a) => a.priority === 'high');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assignments.filter((a) => {
      const isDone = a.status === 'submitted' || a.status === 'graded';
      if (statusFilter === 'pending' && isDone) return false;
      if (statusFilter === 'completed' && !isDone) return false;
      if (!q) return true;
      return (
        a.title?.toLowerCase().includes(q) ||
        a.subject?.toLowerCase().includes(q) ||
        a.faculty?.toLowerCase().includes(q)
      );
    });
  }, [assignments, search, statusFilter]);

  const hasData = assignments.length > 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Tasks"
        title="Assignments"
        description="Deadlines and priorities from your records — add manually or import via Upload."
        actions={
          <Button onClick={() => setIsAddModalOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" aria-hidden /> Add Assignment
          </Button>
        }
      />

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
        >
          {error}
        </div>
      )}

      {/* Compact Informative Stat Strip (8px spacing, subtle surface differentiation) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            label: 'Total tasks',
            value: assignments.length,
            icon: Layers,
            iconWrap: 'bg-primary/12 text-primary',
          },
          {
            label: 'Pending',
            value: pending.length,
            icon: Clock,
            iconWrap: 'bg-amber/12 text-amber-bright',
          },
          {
            label: 'High priority',
            value: critical.length,
            icon: Flag,
            iconWrap:
              critical.length > 0
                ? 'bg-rose-500/12 text-rose-400'
                : 'bg-primary/12 text-primary',
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl bg-card/55 backdrop-blur-sm border border-border/35 px-5 py-4 flex items-center gap-4 transition-colors duration-200 hover:bg-card/75"
            >
              <div
                className={cn(
                  'w-11 h-11 rounded-xl flex items-center justify-center shrink-0',
                  stat.iconWrap
                )}
                aria-hidden
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground mb-0.5">
                  {stat.label}
                </p>
                {loading ? (
                  <Skeleton className="h-7 w-10 rounded-md" />
                ) : (
                  <p className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                    {stat.value}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Workspace (2 cols) + Focus Panel (1 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 rounded-2xl bg-card/55 backdrop-blur-sm border border-border/35 p-6">
          {/* Search Bar + Filter Toggle */}
          <div className="flex items-center gap-2 pb-5">
            <div className="flex-1 flex items-center gap-3 rounded-xl bg-background/45 border border-border/45 px-3.5 h-10 focus-within:border-primary/60 transition-colors">
              <Search className="w-4 h-4 text-muted-foreground shrink-0" aria-hidden />
              <label htmlFor="assignment-search" className="sr-only">
                Search assignments
              </label>
              <input
                id="assignment-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title, subject, or faculty…"
                className="bg-transparent border-none outline-none text-sm w-full text-foreground placeholder:text-muted-foreground/60"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              aria-expanded={showFilters}
              aria-label="Filter assignments"
              className={cn(
                'h-10 w-10 rounded-xl border flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 cursor-pointer',
                showFilters || statusFilter !== 'all'
                  ? 'bg-primary/15 border-primary/40 text-primary'
                  : 'bg-background/45 border-border/45 text-muted-foreground hover:text-foreground'
              )}
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>

          {showFilters && (
            <div className="flex flex-wrap items-center gap-2 pb-5">
              {(['all', 'pending', 'completed'] as StatusFilter[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer',
                    statusFilter === tab
                      ? 'bg-primary/15 text-primary'
                      : 'bg-background/40 text-muted-foreground hover:text-foreground'
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="space-y-3" aria-busy="true" aria-label="Loading assignments">
              <Skeleton className="h-20 w-full rounded-xl" />
              <Skeleton className="h-20 w-full rounded-xl" />
              <Skeleton className="h-20 w-full rounded-xl" />
            </div>
          ) : !hasData ? (
            <EmptyState
              icon={ClipboardList}
              title="No assignments yet"
              description="Add a task manually, or upload an assignment list. Deadlines and priority will show here once data exists."
              action={
                <Button onClick={() => setIsAddModalOpen(true)} className="gap-2">
                  <Plus className="w-4 h-4" aria-hidden /> Add Your First Assignment
                </Button>
              }
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              compact
              icon={Search}
              title="No matching assignments"
              description={
                search
                  ? `Nothing matches “${search}”. Try a different title or subject.`
                  : `No ${statusFilter} assignments found.`
              }
              action={
                <Button
                  variant="ghost"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('all');
                  }}
                >
                  Reset filters
                </Button>
              }
            />
          ) : (
            <ul className="space-y-2.5">
              {filtered.map((assignment) => {
                const isDone =
                  assignment.status === 'submitted' || assignment.status === 'graded';
                return (
                  <li
                    key={assignment.id}
                    className="p-4 rounded-xl bg-background/40 border border-border/35 hover:border-border/70 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div
                          className={cn(
                            'p-2 rounded-lg flex items-center justify-center shrink-0 mt-0.5',
                            isDone
                              ? 'bg-emerald-500/12 text-emerald-400'
                              : 'bg-primary/12 text-primary'
                          )}
                          aria-hidden
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <Clock className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3
                            className={cn(
                              'text-sm font-semibold leading-snug mb-1 truncate text-foreground',
                              isDone && 'line-through opacity-60'
                            )}
                          >
                            {assignment.title}
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            <span className="text-primary font-medium">
                              {assignment.subject}
                            </span>
                            {assignment.faculty ? ` · ${assignment.faculty}` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4">
                        <div className="sm:text-right">
                          <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground mb-0.5">
                            Deadline
                          </p>
                          <p
                            className={cn(
                              'text-xs font-semibold tabular-nums',
                              assignment.priority === 'high' && !isDone
                                ? 'text-rose-400'
                                : 'text-foreground/85',
                              isDone && 'line-through opacity-50'
                            )}
                          >
                            {assignment.deadline?.toDate?.().toLocaleDateString() ||
                              'No date'}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              toggleStatus(assignment.id, assignment.status)
                            }
                            aria-label={
                              isDone ? 'Mark as pending' : 'Mark as complete'
                            }
                            className={cn(
                              'w-8 h-8 rounded-full border flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 cursor-pointer',
                              isDone
                                ? 'bg-primary border-primary text-primary-foreground'
                                : 'border-border text-muted-foreground hover:border-primary hover:text-primary'
                            )}
                          >
                            <CheckCircle2 className="w-4 h-4" aria-hidden />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(assignment.id)}
                            aria-label={`Delete ${assignment.title}`}
                            className="p-2 text-muted-foreground hover:text-rose-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden />
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Balanced Focus Panel */}
        <aside className="rounded-2xl bg-card/55 backdrop-blur-sm border border-border/35 p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Target className="w-4 h-4 text-primary" aria-hidden />
            <h2 className="text-base font-semibold text-foreground tracking-tight">
              Focus
            </h2>
          </div>

          {loading ? (
            <Skeleton className="h-24 w-full rounded-xl" />
          ) : critical.length > 0 ? (
            <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-400 mb-1.5">
                High priority
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {critical.length} high-priority task
                {critical.length === 1 ? '' : 's'} pending. Start with{' '}
                <span className="text-foreground font-medium">
                  {critical[0].title}
                </span>
                .
              </p>
            </div>
          ) : hasData ? (
            <div className="rounded-xl bg-primary/10 border border-primary/20 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-primary mb-1.5">
                No high-priority backlog
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Nothing marked high priority. Use pending items for steady progress.
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground leading-relaxed">
              Priority guidance appears after you add or upload assignments.
            </p>
          )}
        </aside>
      </div>

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add assignment"
      >
        <form onSubmit={handleAddAssignment} className="space-y-4">
          <Input
            label="Title"
            placeholder="e.g. Lab report"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Subject"
              placeholder="PHY101"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              required
            />
            <Input
              label="Faculty"
              placeholder="Optional"
              value={formData.faculty}
              onChange={(e) => setFormData({ ...formData, faculty: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Deadline"
              type="date"
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              required
            />
            <div className="space-y-2">
              <label
                htmlFor="assignment-priority"
                className="block text-sm font-semibold text-muted-foreground ml-1"
              >
                Priority
              </label>
              <select
                id="assignment-priority"
                value={formData.priority}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    priority: e.target.value as AssignmentRecord['priority'],
                  })
                }
                className="w-full h-12 bg-muted/40 border border-border/80 rounded-2xl px-4 text-sm outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
          <Button type="submit" className="w-full h-12 mt-2" isLoading={saving}>
            Save assignment
          </Button>
        </form>
      </Modal>
    </div>
  );
};

export default Assignments;
