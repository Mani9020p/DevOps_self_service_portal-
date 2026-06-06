import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

export type ProjectStatus = 'running' | 'stopped' | 'error' | 'building';
export type Environment = 'production' | 'staging' | 'development';
export type DeploymentStatus = 'success' | 'failed' | 'building' | 'pending' | 'cancelled';
export type ContainerStatus = 'running' | 'stopped' | 'paused' | 'restarting';
export type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
export type NotifType = 'success' | 'error' | 'warning' | 'info';

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  environment: Environment;
  language: string;
  lastDeployed: string;
  commits: number;
  health: number;
  branch: string;
}

export interface Deployment {
  id: string;
  projectId: string;
  projectName: string;
  version: string;
  status: DeploymentStatus;
  environment: Environment;
  timestamp: string;
  duration: string;
  branch: string;
  author: string;
  stages: { name: string; status: DeploymentStatus; duration: string }[];
}

export interface Container {
  id: string;
  name: string;
  image: string;
  status: ContainerStatus;
  cpu: number;
  memory: number;
  memoryLimit: number;
  ports: string;
  uptime: string;
}

export interface ActivityItem {
  id: string;
  type: 'deploy' | 'build' | 'alert' | 'info' | 'error';
  message: string;
  service: string;
  timestamp: string;
}

export interface AppNotification {
  id: string;
  type: NotifType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface LearningTopic {
  id: string;
  title: string;
  description: string;
  iconName: string;
  lessons: number;
  completedLessons: number;
  color: string;
  content: LessonContent[];
}

export interface LessonContent {
  title: string;
  body: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  message: string;
  service: string;
}

export interface Metrics {
  cpu: number;
  memory: number;
  storage: number;
  networkIn: number;
  networkOut: number;
  cpuHistory: number[];
  memHistory: number[];
}

const INITIAL_PROJECTS: Project[] = [
  { id: 'p1', name: 'react-web-app', description: 'Customer-facing React frontend', status: 'running', environment: 'production', language: 'React', lastDeployed: '2h ago', commits: 147, health: 98, branch: 'main' },
  { id: 'p2', name: 'api-service', description: 'Core REST API service', status: 'running', environment: 'production', language: 'Python', lastDeployed: '5h ago', commits: 89, health: 95, branch: 'main' },
  { id: 'p3', name: 'ml-pipeline', description: 'ML training pipeline', status: 'stopped', environment: 'staging', language: 'Python', lastDeployed: '1d ago', commits: 34, health: 0, branch: 'develop' },
  { id: 'p4', name: 'data-ingestion', description: 'ETL data pipeline service', status: 'error', environment: 'development', language: 'Node.js', lastDeployed: '3d ago', commits: 21, health: 0, branch: 'feature/v2' },
  { id: 'p5', name: 'auth-service', description: 'JWT authentication service', status: 'running', environment: 'production', language: 'Go', lastDeployed: '12h ago', commits: 67, health: 100, branch: 'main' },
  { id: 'p6', name: 'notification-svc', description: 'Push notification service', status: 'building', environment: 'staging', language: 'Node.js', lastDeployed: '30m ago', commits: 12, health: 0, branch: 'develop' },
];

const INITIAL_DEPLOYMENTS: Deployment[] = [
  {
    id: 'd1', projectId: 'p1', projectName: 'react-web-app', version: 'v2.4.1', status: 'success',
    environment: 'production', timestamp: '2h ago', duration: '4m 32s', branch: 'main', author: 'Alex Chen',
    stages: [
      { name: 'Build', status: 'success', duration: '1m 12s' },
      { name: 'Test', status: 'success', duration: '2m 8s' },
      { name: 'Deploy', status: 'success', duration: '1m 12s' },
    ],
  },
  {
    id: 'd2', projectId: 'p2', projectName: 'api-service', version: 'v1.8.0', status: 'success',
    environment: 'production', timestamp: '5h ago', duration: '2m 18s', branch: 'main', author: 'Sarah K.',
    stages: [
      { name: 'Build', status: 'success', duration: '0m 45s' },
      { name: 'Test', status: 'success', duration: '1m 10s' },
      { name: 'Deploy', status: 'success', duration: '0m 23s' },
    ],
  },
  {
    id: 'd3', projectId: 'p6', projectName: 'notification-svc', version: 'v0.3.0', status: 'building',
    environment: 'staging', timestamp: '30m ago', duration: '-', branch: 'develop', author: 'Dev Bot',
    stages: [
      { name: 'Build', status: 'building', duration: '-' },
      { name: 'Test', status: 'pending', duration: '-' },
      { name: 'Deploy', status: 'pending', duration: '-' },
    ],
  },
  {
    id: 'd4', projectId: 'p4', projectName: 'data-ingestion', version: 'v0.9.5', status: 'failed',
    environment: 'development', timestamp: '3d ago', duration: '1m 12s', branch: 'feature/v2', author: 'Mike R.',
    stages: [
      { name: 'Build', status: 'success', duration: '0m 55s' },
      { name: 'Test', status: 'failed', duration: '0m 17s' },
      { name: 'Deploy', status: 'cancelled', duration: '-' },
    ],
  },
];

const INITIAL_CONTAINERS: Container[] = [
  { id: 'c1', name: 'nginx-proxy', image: 'nginx:1.24', status: 'running', cpu: 2.1, memory: 45, memoryLimit: 256, ports: '80, 443', uptime: '14d 6h' },
  { id: 'c2', name: 'postgres-db', image: 'postgres:15', status: 'running', cpu: 8.4, memory: 312, memoryLimit: 512, ports: '5432', uptime: '14d 6h' },
  { id: 'c3', name: 'redis-cache', image: 'redis:7', status: 'running', cpu: 0.8, memory: 28, memoryLimit: 128, ports: '6379', uptime: '3d 2h' },
  { id: 'c4', name: 'ml-worker', image: 'python:3.11-slim', status: 'stopped', cpu: 0, memory: 0, memoryLimit: 2048, ports: '-', uptime: '-' },
  { id: 'c5', name: 'grafana', image: 'grafana:10.2', status: 'running', cpu: 3.2, memory: 186, memoryLimit: 512, ports: '3000', uptime: '5d 14h' },
  { id: 'c6', name: 'prometheus', image: 'prom/prometheus:v2.48', status: 'running', cpu: 5.1, memory: 248, memoryLimit: 512, ports: '9090', uptime: '5d 14h' },
];

const INITIAL_ACTIVITY: ActivityItem[] = [
  { id: 'a1', type: 'deploy', message: 'react-web-app v2.4.1 deployed to production', service: 'react-web-app', timestamp: '2h ago' },
  { id: 'a2', type: 'build', message: 'api-service build #89 passed all tests', service: 'api-service', timestamp: '5h ago' },
  { id: 'a3', type: 'alert', message: 'CPU usage spike detected on api-service (82%)', service: 'api-service', timestamp: '7h ago' },
  { id: 'a4', type: 'deploy', message: 'auth-service v3.1.2 deployed to production', service: 'auth-service', timestamp: '12h ago' },
  { id: 'a5', type: 'error', message: 'data-ingestion build failed: test suite error', service: 'data-ingestion', timestamp: '3d ago' },
  { id: 'a6', type: 'info', message: 'Auto-scaling triggered: added 2 instances', service: 'api-service', timestamp: '4d ago' },
];

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  { id: 'n1', type: 'success', title: 'Deployment Success', message: 'react-web-app v2.4.1 is live in production', timestamp: '2h ago', read: false },
  { id: 'n2', type: 'warning', title: 'High CPU Usage', message: 'api-service CPU at 82% — consider scaling', timestamp: '7h ago', read: false },
  { id: 'n3', type: 'info', title: 'Build Complete', message: 'notification-svc v0.3.0 build started', timestamp: '30m ago', read: false },
  { id: 'n4', type: 'error', title: 'Deployment Failed', message: 'data-ingestion v0.9.5 failed at test stage', timestamp: '3d ago', read: true },
  { id: 'n5', type: 'success', title: 'Auto-Scaling', message: '2 new instances added to api-service cluster', timestamp: '4d ago', read: true },
];

const INITIAL_TOPICS: LearningTopic[] = [
  {
    id: 'l1', title: 'Linux Fundamentals', description: 'Master the command line and file system', iconName: 'terminal', lessons: 8, completedLessons: 5, color: '#F97316',
    content: [
      { title: 'Navigation & Files', body: 'ls, cd, pwd, mkdir, rm, cp, mv — the building blocks of terminal navigation.\n\n`ls -la` lists all files with permissions.\n`cd ..` moves up a directory.\n`pwd` prints your current path.' },
      { title: 'Permissions', body: 'Linux uses a 3-group permission model: owner, group, others.\n\n`chmod 755 file` sets rwxr-xr-x\n`chown user:group file` changes ownership\n`sudo` runs as superuser' },
    ],
  },
  {
    id: 'l2', title: 'Git & GitHub', description: 'Version control and collaboration', iconName: 'git-branch', lessons: 6, completedLessons: 6, color: '#3FB950',
    content: [
      { title: 'Core Commands', body: 'git init, clone, add, commit, push, pull — the daily workflow.\n\n```bash\ngit add .\ngit commit -m "feat: add feature"\ngit push origin main\n```' },
      { title: 'Branching', body: 'Branches isolate work. Use feature branches for every change.\n\n`git checkout -b feature/my-feature`\n`git merge` or open a Pull Request on GitHub.' },
    ],
  },
  {
    id: 'l3', title: 'Docker', description: 'Containerize and ship applications', iconName: 'box', lessons: 10, completedLessons: 3, color: '#2196F3',
    content: [
      { title: 'Containers vs VMs', body: 'Containers share the host OS kernel, making them faster and lighter than VMs.\n\nA container packages your app + dependencies into one portable unit.' },
      { title: 'Dockerfile Basics', body: '```dockerfile\nFROM node:18-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm install\nCOPY . .\nEXPOSE 3000\nCMD ["node", "server.js"]\n```' },
    ],
  },
  {
    id: 'l4', title: 'CI/CD Pipelines', description: 'Automate build, test, and deploy', iconName: 'git-merge', lessons: 7, completedLessons: 1, color: '#9B59B6',
    content: [
      { title: 'What is CI/CD?', body: 'Continuous Integration automatically tests code on every push. Continuous Deployment automatically ships passing code to production.\n\nThis eliminates manual deployments and catches bugs early.' },
    ],
  },
  {
    id: 'l5', title: 'Kubernetes', description: 'Orchestrate containers at scale', iconName: 'layers', lessons: 12, completedLessons: 0, color: '#326CE5',
    content: [
      { title: 'Pods & Deployments', body: 'A Pod is the smallest deployable unit in Kubernetes. A Deployment manages a set of identical Pods.\n\nUse `kubectl get pods` to list running pods.' },
    ],
  },
  {
    id: 'l6', title: 'AWS Basics', description: 'Cloud infrastructure fundamentals', iconName: 'cloud', lessons: 9, completedLessons: 2, color: '#FF9900',
    content: [
      { title: 'Core Services', body: 'EC2: virtual machines\nS3: object storage\nRDS: managed databases\nLambda: serverless functions\nECS/EKS: container orchestration' },
    ],
  },
];

function makeMetrics(): Metrics {
  return {
    cpu: 34 + Math.random() * 20,
    memory: 58 + Math.random() * 10,
    storage: 42,
    networkIn: 12 + Math.random() * 8,
    networkOut: 6 + Math.random() * 4,
    cpuHistory: Array.from({ length: 20 }, () => Math.floor(20 + Math.random() * 60)),
    memHistory: Array.from({ length: 20 }, () => Math.floor(50 + Math.random() * 20)),
  };
}

function makeLogs(): LogEntry[] {
  const services = ['api-service', 'react-web-app', 'nginx-proxy', 'auth-service', 'postgres-db'];
  const messages: { level: LogLevel; msg: string }[] = [
    { level: 'INFO', msg: 'Request GET /api/v1/users 200 OK [45ms]' },
    { level: 'INFO', msg: 'Database connection pool: 8/20 connections active' },
    { level: 'WARN', msg: 'Rate limit approaching for IP 192.168.1.100 (90/100 req/min)' },
    { level: 'ERROR', msg: 'Connection timeout to redis:6379 — retrying in 5s' },
    { level: 'DEBUG', msg: 'Cache miss for key user:profile:12345' },
    { level: 'INFO', msg: 'Health check passed — all services nominal' },
    { level: 'WARN', msg: 'Memory usage at 78% — consider scaling' },
    { level: 'ERROR', msg: 'Failed to parse request body: unexpected token at position 142' },
    { level: 'INFO', msg: 'Scheduled job "cleanup-expired-tokens" completed in 234ms' },
    { level: 'INFO', msg: 'New WebSocket connection from client 8f2a1c' },
    { level: 'DEBUG', msg: 'JWT token validated for user_id: 7823' },
    { level: 'WARN', msg: 'Slow query detected (1.2s): SELECT * FROM events WHERE ...' },
    { level: 'ERROR', msg: 'S3 upload failed: bucket quota exceeded' },
    { level: 'INFO', msg: 'Auto-scaling triggered: adding 1 instance to api-service' },
    { level: 'INFO', msg: 'Deployment pipeline step "test" completed successfully' },
  ];
  const now = Date.now();
  return messages.map((m, i) => ({
    id: `log-${i}`,
    timestamp: new Date(now - i * 18000).toISOString().replace('T', ' ').slice(0, 19),
    level: m.level,
    message: m.msg,
    service: services[i % services.length],
  }));
}

interface DataContextType {
  projects: Project[];
  deployments: Deployment[];
  containers: Container[];
  activity: ActivityItem[];
  notifications: AppNotification[];
  learningTopics: LearningTopic[];
  logs: LogEntry[];
  metrics: Metrics;
  addProject: (p: Omit<Project, 'id' | 'commits' | 'health' | 'lastDeployed'>) => void;
  deleteProject: (id: string) => void;
  updateContainerStatus: (id: string, status: ContainerStatus) => void;
  markAllNotificationsRead: () => void;
  updateTopicProgress: (id: string, completed: number) => void;
  unreadCount: number;
}

const DataContext = createContext<DataContextType | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [deployments] = useState<Deployment[]>(INITIAL_DEPLOYMENTS);
  const [containers, setContainers] = useState<Container[]>(INITIAL_CONTAINERS);
  const [activity] = useState<ActivityItem[]>(INITIAL_ACTIVITY);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [learningTopics, setLearningTopics] = useState<LearningTopic[]>(INITIAL_TOPICS);
  const [logs] = useState<LogEntry[]>(makeLogs());
  const [metrics] = useState<Metrics>(makeMetrics());

  useEffect(() => {
    loadSaved();
  }, []);

  async function loadSaved() {
    try {
      const p = await AsyncStorage.getItem('devops_projects');
      if (p) setProjects(JSON.parse(p));
      const lt = await AsyncStorage.getItem('devops_topics');
      if (lt) setLearningTopics(JSON.parse(lt));
      const notifs = await AsyncStorage.getItem('devops_notifs');
      if (notifs) setNotifications(JSON.parse(notifs));
    } catch { /* ignore */ }
  }

  function addProject(data: Omit<Project, 'id' | 'commits' | 'health' | 'lastDeployed'>) {
    const np: Project = { ...data, id: Date.now().toString(), commits: 0, health: 0, lastDeployed: 'Never' };
    const updated = [np, ...projects];
    setProjects(updated);
    AsyncStorage.setItem('devops_projects', JSON.stringify(updated)).catch(() => {});
  }

  function deleteProject(id: string) {
    const updated = projects.filter(p => p.id !== id);
    setProjects(updated);
    AsyncStorage.setItem('devops_projects', JSON.stringify(updated)).catch(() => {});
  }

  function updateContainerStatus(id: string, status: ContainerStatus) {
    setContainers(prev => prev.map(c => c.id === id ? { ...c, status, cpu: status === 'running' ? 2 : 0, memory: status === 'running' ? 64 : 0 } : c));
  }

  function markAllNotificationsRead() {
    const updated = notifications.map(n => ({ ...n, read: true }));
    setNotifications(updated);
    AsyncStorage.setItem('devops_notifs', JSON.stringify(updated)).catch(() => {});
  }

  function updateTopicProgress(id: string, completed: number) {
    const updated = learningTopics.map(t => t.id === id ? { ...t, completedLessons: completed } : t);
    setLearningTopics(updated);
    AsyncStorage.setItem('devops_topics', JSON.stringify(updated)).catch(() => {});
  }

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <DataContext.Provider value={{ projects, deployments, containers, activity, notifications, learningTopics, logs, metrics, addProject, deleteProject, updateContainerStatus, markAllNotificationsRead, updateTopicProgress, unreadCount }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
