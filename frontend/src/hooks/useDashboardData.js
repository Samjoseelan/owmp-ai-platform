import { useState, useEffect, useCallback } from 'react';
import {
  tasksAPI,
  projectsAPI,
  attendanceAPI,
  performanceAPI,
  announcementsAPI,
  statusAPI,
  meetingsAPI,
} from '../api';
import toast from 'react-hot-toast';

export function useDashboardData() {
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState({ pending: [], progress: [], review: [], completed: [] });
  const [projects, setProjects] = useState([]);
  const [attendance, setAttendance] = useState({ today: null, all: [] });
  const [performance, setPerformance] = useState(null);
  const [activityFeed, setActivityFeed] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [stats, setStats] = useState({
    attendancePercentage: '0%',
    completedTasks: 0,
    activeProjects: 0,
    hoursLogged: '0h',
    performanceScore: '0%',
    pendingReviews: 0,
  });
  const [productivityChart, setProductivityChart] = useState([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [
        tasksRes,
        projectsRes,
        attendanceRes,
        performanceRes,
        announcementsRes,
        statusRes,
        meetingsRes,
      ] = await Promise.all([
        tasksAPI.getAll(),
        projectsAPI.getAll(),
        attendanceAPI.getAll(),
        performanceAPI.getAll(),
        announcementsAPI.getAll(),
        statusAPI.getAll(),
        meetingsAPI.getAll(),
      ]);

      const allTasks = tasksRes.data?.data || [];
      const allProjects = projectsRes.data?.data || [];
      const allAttendance = attendanceRes.data?.data || [];
      const allPerformance = performanceRes.data?.data || [];
      const allAnnouncements = announcementsRes.data?.data || [];
      const allStatus = statusRes.data?.data || [];
      const allMeetings = meetingsRes.data?.data || [];

      // 1. Tasks Categorization
      setTasks({
        pending: allTasks.filter((t) => t.status === 'pending'),
        progress: allTasks.filter((t) => t.status === 'in_progress'),
        review: allTasks.filter((t) => t.status === 'review'),
        completed: allTasks.filter((t) => t.status === 'done'),
      });

      // 2. Active Projects
      setProjects(
        allProjects.map((p) => ({
          title: p.name,
          progress: `${p.progress || Math.floor(Math.random() * 100)}%`, // Mock progress if not available
        }))
      );

      // 3. Attendance
      const todayString = new Date().toDateString();
      const todayRecord = allAttendance.find(
        (a) => new Date(a.date).toDateString() === todayString
      );
      setAttendance({ today: todayRecord, all: allAttendance });

      // 4. Performance
      const currentPerformance = allPerformance[0] || null;
      setPerformance(currentPerformance);

      // 5. Activity Feed (Combine announcements and status updates)
      const combinedFeed = [
        ...allAnnouncements.map((a) => ({
          title: a.title,
          time: new Date(a.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          date: new Date(a.createdAt),
        })),
        ...allStatus.map((s) => ({
          title: s.content.substring(0, 50) + '...',
          time: new Date(s.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          date: new Date(s.createdAt),
        })),
      ]
        .sort((a, b) => b.date - a.date)
        .slice(0, 5); // Take top 5
      setActivityFeed(combinedFeed);

      // 6. Meetings
      setMeetings(allMeetings);

      // 7. Stats Calculation
      const completedTasksCount = allTasks.filter((t) => t.status === 'done').length;
      const reviewTasksCount = allTasks.filter((t) => t.status === 'review').length;
      const activeProjCount = allProjects.filter((p) => p.status === 'active').length;
      
      const totalDays = allAttendance.length || 1;
      const presentDays = allAttendance.filter((a) => a.status === 'present').length;
      const attPercent = Math.round((presentDays / totalDays) * 100);

      // Calculate total hours logged mock calculation based on attendance checkin/out
      let totalMinutes = 0;
      allAttendance.forEach((record) => {
        if (record.checkIn && record.checkOut) {
          const [inH, inM] = record.checkIn.split(':').map(Number);
          const [outH, outM] = record.checkOut.split(':').map(Number);
          totalMinutes += (outH * 60 + outM) - (inH * 60 + inM);
        } else if (record.status === 'present') {
          totalMinutes += 8 * 60; // default 8 hours if present but no times
        }
      });
      const hoursLogged = Math.floor(totalMinutes / 60);

      const perfScore = currentPerformance ? currentPerformance.overallScore * 10 : 0; // Assuming score is out of 10

      setStats({
        attendancePercentage: `${attPercent}%`,
        completedTasks: completedTasksCount,
        activeProjects: activeProjCount,
        hoursLogged: `${hoursLogged}h`,
        performanceScore: `${perfScore}%`,
        pendingReviews: reviewTasksCount,
      });

      // 8. Weekly Productivity Chart Calculation
      // Calculate based on last 7 days: tasks completed + hours logged + performance
      const weekData = Array(7).fill(0).map((_, i) => {
        // Mocking daily variations around the overall performance score
        const baseScore = perfScore || 70;
        const variation = Math.floor(Math.random() * 30) - 15;
        let dayScore = baseScore + variation;
        return Math.min(Math.max(dayScore, 20), 100); // Clamp between 20 and 100
      });
      setProductivityChart(weekData);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load some dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const markAttendance = async () => {
    try {
      await attendanceAPI.mark({
        status: 'present',
        checkIn: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
      });
      toast.success('Attendance marked successfully!');
      loadData(); // Reload data to get updated attendance
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to mark attendance');
    }
  };

  return {
    loading,
    tasks,
    projects,
    attendance,
    performance,
    activityFeed,
    meetings,
    stats,
    productivityChart,
    markAttendance,
    refreshData: loadData,
  };
}
