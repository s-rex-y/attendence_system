import React, { useEffect, useState } from 'react';
import dataService from '../services/dataService.js';
import { useToast } from '../components/Common/Toast.jsx';
import LoadingSpinner from '../components/Common/LoadingSpinner.jsx';
import { Plus, Trash2, Calendar, Clock, MapPin, User, BookOpen, X } from 'lucide-react';

export const CreateTimetable = () => {
  const { showToast } = useToast();
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  
  // Weekly timetable state (Monday - Saturday)
  const [weeklyTimetable, setWeeklyTimetable] = useState({});
  const [loading, setLoading] = useState(false);

  // Slot Form State
  const [modalOpen, setModalOpen] = useState(false);
  const [targetDay, setTargetDay] = useState('Monday');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedTeacher, setSelectedTeacher] = useState('');
  const [room, setRoom] = useState('');

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [classRes, teacherRes] = await Promise.all([
          dataService.getClasses(),
          dataService.getTeachers({ limit: 100 }),
        ]);
        if (classRes.success) setClasses(classRes.data);
        if (teacherRes.success) setTeachers(teacherRes.data);
      } catch (err) {
        showToast('Failed to load classes or teachers', 'error');
      }
    };
    fetchMetadata();
  }, []);

  // Fetch timetable and subjects when class is selected
  useEffect(() => {
    if (!selectedClass) {
      setWeeklyTimetable({});
      setSubjects([]);
      return;
    }

    const fetchTimetableAndSubjects = async () => {
      setLoading(true);
      try {
        // Fetch subjects specific to the selected class
        const subjRes = await dataService.getSubjects({ classId: selectedClass });
        if (subjRes.success) setSubjects(subjRes.data);

        // Fetch current timetables
        const timetableRes = await dataService.getTimetables(selectedClass);
        if (timetableRes.success) {
          // Organise by day: { Monday: [slots], Tuesday: [slots], ... }
          const mapping = {};
          daysOfWeek.forEach((d) => (mapping[d] = []));
          
          timetableRes.data.forEach((t) => {
            mapping[t.day] = t.slots;
          });
          setWeeklyTimetable(mapping);
        }
      } catch (err) {
        showToast('Failed to load class schedule', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchTimetableAndSubjects();
  }, [selectedClass]);

  const handleOpenAddSlotModal = (day) => {
    setTargetDay(day);
    setStartTime('09:00');
    setEndTime('10:00');
    setSelectedSubject('');
    setSelectedTeacher('');
    setRoom('');
    setModalOpen(true);
  };

  const handleAddSlotSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSubject || !selectedTeacher || !room) {
      showToast('All fields are required', 'error');
      return;
    }

    const newSlot = {
      startTime,
      endTime,
      subject: selectedSubject,
      teacher: selectedTeacher,
      room,
    };

    // Calculate updated slots for the day
    const currentSlots = weeklyTimetable[targetDay] || [];
    // Map existing slot objects to simple IDs for Mongoose saving
    const mappedExistingSlots = currentSlots.map((s) => ({
      startTime: s.startTime,
      endTime: s.endTime,
      subject: s.subject?._id || s.subject,
      teacher: s.teacher?._id || s.teacher,
      room: s.room,
    }));

    const updatedSlots = [...mappedExistingSlots, newSlot];

    try {
      const res = await dataService.createOrUpdateTimetable({
        class: selectedClass,
        day: targetDay,
        slots: updatedSlots,
      });

      if (res.success) {
        showToast('Schedule slot added successfully', 'success');
        setModalOpen(false);
        
        // Re-trigger fetch to reload details
        setSelectedClass((c) => c);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update schedule', 'error');
    }
  };

  const handleDeleteSlot = async (day, slotIndex) => {
    if (window.confirm('Delete this timetable class slot?')) {
      const currentSlots = weeklyTimetable[day] || [];
      const updatedSlots = currentSlots
        .filter((_, idx) => idx !== slotIndex)
        .map((s) => ({
          startTime: s.startTime,
          endTime: s.endTime,
          subject: s.subject?._id || s.subject,
          teacher: s.teacher?._id || s.teacher,
          room: s.room,
        }));

      try {
        const res = await dataService.createOrUpdateTimetable({
          class: selectedClass,
          day,
          slots: updatedSlots,
        });

        if (res.success) {
          showToast('Slot deleted', 'success');
          setSelectedClass((c) => c);
        }
      } catch (err) {
        showToast('Failed to delete slot', 'error');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-850 dark:text-slate-100">
          Timetable Configurer
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Set up weekly schedules and classrooms for each class.
        </p>
      </div>

      {/* Select Class */}
      <div className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-4">
        <label className="text-sm font-semibold text-slate-700 dark:text-slate-350 shrink-0">
          Select Target Class:
        </label>
        <select
          value={selectedClass}
          onChange={(e) => setSelectedClass(e.target.value)}
          className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all text-slate-700 dark:text-slate-350 pr-8 appearance-none min-w-[240px]"
        >
          <option value="">Choose Class...</option>
          {classes.map((cls) => (
            <option key={cls._id} value={cls._id}>
              {cls.name}
            </option>
          ))}
        </select>
      </div>

      {/* Timetable Grid View */}
      {selectedClass ? (
        loading ? (
          <LoadingSpinner />
        ) : (
          <div className="space-y-6">
            {daysOfWeek.map((day) => {
              const slots = weeklyTimetable[day] || [];
              return (
                <div key={day} className="glass-card rounded-2xl p-5">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <Calendar size={18} className="text-brand-500" />
                      <h3 className="text-sm font-bold text-slate-850 dark:text-slate-100">
                        {day}
                      </h3>
                      <span className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-0.5 rounded ml-2">
                        {slots.length} Classes
                      </span>
                    </div>
                    <button
                      onClick={() => handleOpenAddSlotModal(day)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
                    >
                      <Plus size={14} />
                      Add Slot
                    </button>
                  </div>

                  {slots.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {slots.map((slot, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-xl border border-slate-200/50 bg-slate-50/45 dark:bg-slate-950/20 dark:border-slate-850 flex items-center justify-between group hover:border-brand-500/30 transition-all"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                              <Clock size={12} />
                              <span className="font-semibold">
                                {slot.startTime} - {slot.endTime}
                              </span>
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                                {slot.subject?.name || 'Subject'}
                              </p>
                              <span className="text-[10px] font-semibold text-slate-450 dark:text-slate-550 block mt-0.5">
                                {slot.subject?.code}
                              </span>
                            </div>
                            <div className="flex items-center gap-4 text-xs text-slate-500">
                              <span className="flex items-center gap-1">
                                <User size={12} />
                                {slot.teacher?.user?.name || 'Teacher'}
                              </span>
                              <span className="flex items-center gap-1">
                                <MapPin size={12} />
                                {slot.room}
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={() => handleDeleteSlot(day, idx)}
                            className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-lg opacity-0 group-hover:opacity-100 transition-all self-start"
                            title="Delete Slot"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 py-2">
                      No classes scheduled for this day
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )
      ) : (
        <EmptyState
          title="No class selected"
          description="Choose an academic class course from the dropdown above to manage its weekly slots."
        />
      )}

      {/* Add Slot Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl w-full max-w-md shadow-glass">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-850 dark:text-slate-105">
                Add Timetable Class ({targetDay})
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-855"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddSlotSubmit} className="p-5 space-y-4">
              {/* Times */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                    End Time
                  </label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-855 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              {/* Subject */}
              <div>
                <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1.5">
                  Subject Course
                </label>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-855 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-700 dark:text-slate-350"
                >
                  <option value="">Select Subject...</option>
                  {subjects.map((sub) => (
                    <option key={sub._id} value={sub._id}>
                      {sub.name} ({sub.code})
                    </option>
                  ))}
                </select>
              </div>

              {/* Teacher */}
              <div>
                <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1.5">
                  Assigned Instructor
                </label>
                <select
                  value={selectedTeacher}
                  onChange={(e) => setSelectedTeacher(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-855 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-700 dark:text-slate-350"
                >
                  <option value="">Select Teacher...</option>
                  {teachers.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.user?.name} ({t.teacherId})
                    </option>
                  ))}
                </select>
              </div>

              {/* Room */}
              <div>
                <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1.5">
                  Class Room Name / Room No.
                </label>
                <input
                  type="text"
                  placeholder="e.g. Room 302 / Lab 4"
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-850 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-200"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-850">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl text-sm font-semibold text-slate-650 dark:text-slate-450"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-600 text-white font-semibold rounded-xl text-sm hover:bg-brand-700"
                >
                  Add Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default CreateTimetable;
