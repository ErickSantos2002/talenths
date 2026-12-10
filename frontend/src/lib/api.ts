export const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

const TOKEN_KEY = "talenths_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  options: { public?: boolean } = {}
): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };

  if (!options.public) {
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body != null ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401) {
    clearToken();
    window.location.href = "/login";
    throw new Error("Sessão expirada");
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail ?? "Erro na requisição");
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

const get = <T>(path: string, opts?: { public?: boolean }) => request<T>("GET", path, undefined, opts);
const post = <T>(path: string, body?: unknown, opts?: { public?: boolean }) => request<T>("POST", path, body, opts);
const patch = <T>(path: string, body?: unknown) => request<T>("PATCH", path, body);
const put = <T>(path: string, body?: unknown) => request<T>("PUT", path, body);
const del = (path: string) => request<void>("DELETE", path);

// Telas de equipe escondem quem foi desligado; o RH pede para ver o histórico deles.
const withInactive = (path: string, includeInactive?: boolean) =>
  includeInactive ? `${path}${path.includes("?") ? "&" : "?"}include_inactive=true` : path;

// ── Auth ──────────────────────────────────────────────────────────────────────

export const auth = {
  login: (email: string, password: string) =>
    post<{ access_token: string; user: { id: string; email: string; name?: string } }>(
      "/auth/login", { email, password }, { public: true }
    ),
  register: (email: string, password: string, name: string) =>
    post<{ access_token: string; user: { id: string; email: string; name?: string } }>(
      "/auth/register", { email, password, name }, { public: true }
    ),
  registerInvite: (data: { token: string; name: string; email: string; password: string; phone?: string }) =>
    post<{ access_token: string; user: { id: string; email: string; name?: string } }>(
      "/auth/register-invite", data, { public: true }
    ),
  logout: () => post("/auth/logout"),
  me: () => get<{ id: string; email: string; profile: Record<string, unknown> | null; roles: { role: string; company_id: string }[] }>("/auth/me"),
  updatePassword: (password: string) => patch("/auth/password", { password }),
};

// ── Profiles ──────────────────────────────────────────────────────────────────

export const profiles = {
  me: () => get<Record<string, unknown>>("/profiles/me"),
  update: (data: Record<string, unknown>) => patch<Record<string, unknown>>("/profiles/me", data),
  list: (companyId?: string) =>
    get<Record<string, unknown>[]>(`/profiles${companyId ? `?company_id=${companyId}` : ""}`),
  get: (userId: string) => get<Record<string, unknown>>(`/profiles/${userId}`),
};

// ── Companies ─────────────────────────────────────────────────────────────────

export type PresentationValue = { title: string; description: string };
export type CompanyPresentation = {
  name: string;
  cnpj?: string;
  presentation_mission?: string;
  presentation_vision?: string;
  presentation_history?: string;
  presentation_values: PresentationValue[];
  presentation_cover_url?: string;
};

export const companies = {
  list: () => get<Record<string, unknown>[]>("/companies"),
  create: (data: { name: string; cnpj?: string; status?: string }) =>
    post<Record<string, unknown>>("/companies", data),
  update: (id: string, data: Record<string, unknown>) =>
    patch<Record<string, unknown>>(`/companies/${id}`, data),
  delete: (id: string) => del(`/companies/${id}`),
  getPresentation: () => get<CompanyPresentation>("/companies/presentation"),
  updatePresentation: (data: {
    presentation_mission?: string | null;
    presentation_vision?: string | null;
    presentation_history?: string | null;
    presentation_cover_url?: string | null;
    presentation_values?: PresentationValue[];
  }) => patch<CompanyPresentation>("/companies/presentation", data),
  getInternalRules: () => get<{ rules: InternalRule[] }>("/companies/internal-rules"),
  updateInternalRules: (rules: InternalRule[]) =>
    patch<{ rules: InternalRule[] }>("/companies/internal-rules", { rules }),
};

export type InternalRule = { title: string; content: string };

// ── Departments ───────────────────────────────────────────────────────────────

export const departments = {
  list: (companyId?: string) =>
    get<Record<string, unknown>[]>(`/departments${companyId ? `?company_id=${companyId}` : ""}`),
  create: (data: { name: string; company_id: string }) =>
    post<Record<string, unknown>>("/departments", data),
  update: (id: string, data: Record<string, unknown>) =>
    patch<Record<string, unknown>>(`/departments/${id}`, data),
  delete: (id: string) => del(`/departments/${id}`),
};

// ── Collaborators ─────────────────────────────────────────────────────────────

import type { TerminationReason } from "@/lib/termination";

export type CollaboratorStatus = "active" | "inactive" | "all";

export const collaborators = {
  list: (companyId?: string, status: CollaboratorStatus = "active") => {
    const qs = new URLSearchParams({ status });
    if (companyId) qs.set("company_id", companyId);
    return get<Record<string, unknown>[]>(`/collaborators?${qs}`);
  },
  create: (data: Record<string, unknown>) =>
    post<Record<string, unknown>>("/collaborators", data),
  update: (profileId: string, data: Record<string, unknown>) =>
    patch<Record<string, unknown>>(`/collaborators/${profileId}`, data),
  setManager: (profileId: string, managerUserId: string | null) =>
    put<{ ok: boolean }>(`/collaborators/${profileId}/manager`, { manager_user_id: managerUserId }),
  updateRole: (roleId: string, role: string) =>
    patch<Record<string, unknown>>(`/collaborators/${roleId}/role`, { role }),
  resetPassword: (profileId: string, password: string) =>
    patch<void>(`/collaborators/${profileId}/password`, { password }),
  delete: (profileId: string) => del(`/collaborators/${profileId}`),
  deactivate: (profileId: string, body: { termination_date: string; reason: TerminationReason; note?: string }) =>
    post<void>(`/collaborators/${profileId}/deactivate`, body),
  reactivate: (profileId: string) => post<void>(`/collaborators/${profileId}/reactivate`),
};

// ── Tests ─────────────────────────────────────────────────────────────────────

// ── Invitations ───────────────────────────────────────────────────────────────

export const invitations = {
  list: (companyId?: string) =>
    get<Record<string, unknown>[]>(`/invitations${companyId ? `?company_id=${companyId}` : ""}`),
  byToken: (token: string) =>
    get<Record<string, unknown>>(`/invitations/token/${token}`, { public: true }),
  create: (data: Record<string, unknown>) =>
    post<Record<string, unknown>>("/invitations", data),
  update: (id: string, data: Record<string, unknown>) =>
    patch<Record<string, unknown>>(`/invitations/${id}`, data),
};

// ── Culture ───────────────────────────────────────────────────────────────────

export const culture = {
  get: () => get<{ purpose: string | null; manifesto: string | null; updated_at: string | null; values: { id: string; title: string; description: string | null; position: number }[] }>("/culture"),
  update: (data: { purpose?: string; manifesto?: string }) => put<{ purpose: string | null; manifesto: string | null; updated_at: string | null }>("/culture", data),
  createValue: (data: { title: string; description?: string }) => post<{ id: string; title: string; description: string | null; position: number }>("/culture/values", data),
  updateValue: (id: string, data: { title?: string; description?: string }) => put<{ id: string; title: string; description: string | null; position: number }>(`/culture/values/${id}`, data),
  deleteValue: (id: string) => del(`/culture/values/${id}`),
};

// ── Evaluations ───────────────────────────────────────────────────────────────

import type { EvalCycle, TeamMemberStatus, ScoreItem, NineBoxEntry, MyTeamMember } from "@/types/evaluations";

type EvalCycleInput = Partial<Omit<EvalCycle, "id" | "company_id" | "created_at" | "manual_status">>;

export const evaluations = {
  listCycles: () => get<EvalCycle[]>("/evaluations/cycles"),
  createCycle: (data: EvalCycleInput & { name: string }) => post<EvalCycle>("/evaluations/cycles", data),
  updateCycle: (id: string, data: EvalCycleInput) => put<EvalCycle>(`/evaluations/cycles/${id}`, data),
  submitEvaluation: (data: { eval_cycle_id: string; evaluated_user_id: string; eval_type: "self" | "manager"; scores: ScoreItem[] }) =>
    post<{ ok: boolean; evaluation_id: string }>("/evaluations/submit", data),
  myEvaluation: (cycleId: string) =>
    get<{ submitted: boolean; submitted_at: string | null; scores: ScoreItem[] }>(`/evaluations/my?cycle_id=${cycleId}`),
  teamStatus: (cycleId: string, includeInactive?: boolean) =>
    get<TeamMemberStatus[]>(withInactive(`/evaluations/team-status?cycle_id=${cycleId}`, includeInactive)),
  scores: (cycleId: string, evaluatedUserId: string) =>
    get<{ eval_type: string; submitted_at: string | null; scores: ScoreItem[] }[]>(`/evaluations/scores?cycle_id=${cycleId}&evaluated_user_id=${evaluatedUserId}`),
  myTeam: (cycleId: string) => get<MyTeamMember[]>(`/evaluations/my-team?cycle_id=${cycleId}`),
  consolidate: (cycleId: string) =>
    post<{ ok: boolean; updated: number; pending_manager: number }>(`/evaluations/cycles/${cycleId}/consolidate`),
  calibrate: (cycleId: string, data: { user_id: string; nine_box_x: number; nine_box_y: number; calibration_note?: string }) =>
    put<{ ok: boolean; quadrant: string }>(`/evaluations/cycles/${cycleId}/calibrate`, data),
  nineBox: (cycleId: string, includeInactive?: boolean) =>
    get<{ grid: Record<string, NineBoxEntry[]>; total: number }>(
      withInactive(`/evaluations/9box?cycle_id=${cycleId}`, includeInactive),
    ),
};

// ── Goals ─────────────────────────────────────────────────────────────────────

import type { Cycle, Goal, GoalDetail, GoalCreate, DepartmentOverview, MonthlyPlan, GoalComment } from "@/types/goals";

export const goals = {
  listCycles: () => get<Cycle[]>("/goals/cycles"),
  createCycle: (data: { name: string; start_date: string; end_date: string; min_curve_value?: number; max_progress_value?: number; status?: string }) =>
    post<Cycle>("/goals/cycles", data),
  deleteCycle: (id: string) => del(`/goals/cycles/${id}`),
  updateCycle: (id: string, data: Partial<{ name: string; start_date: string; end_date: string; min_curve_value: number; max_progress_value: number; status: string }>) =>
    put<Cycle>(`/goals/cycles/${id}`, data),
  overview: (cycleId: string, month?: number) =>
    get<DepartmentOverview[]>(`/goals/overview?cycle_id=${cycleId}${month ? `&month=${month}` : ""}`),
  create: (data: GoalCreate) => post<Goal & { weight_warning: boolean }>("/goals", data),
  get: (id: string) => get<GoalDetail>(`/goals/${id}`),
  update: (id: string, data: Partial<GoalCreate>) => put<Goal>(`/goals/${id}`, data),
  move: (id: string, direction: "up" | "down") => post<{ ok: boolean }>(`/goals/${id}/move`, { direction }),
  delete: (id: string) => del(`/goals/${id}`),
  updatePlans: (goalId: string, plans: MonthlyPlan[]) => put<MonthlyPlan[]>(`/goals/${goalId}/plans`, { plans }),
  updateActual: (goalId: string, month: number, data: { actual_value: number; comment?: string }) =>
    put<{ ok: boolean }>(`/goals/${goalId}/actuals/${month}`, data),
  clearActual: (goalId: string, month: number) => del(`/goals/${goalId}/actuals/${month}`),
  listComments: (goalId: string) => get<GoalComment[]>(`/goals/${goalId}/comments`),
  addComment: async (goalId: string, formData: FormData): Promise<GoalComment> => {
    const token = localStorage.getItem("talenths_token");
    const res = await fetch(`${BASE_URL}/goals/${goalId}/comments`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error((err as { detail?: string }).detail ?? `HTTP ${res.status}`);
    }
    return res.json();
  },
  deleteComment: (commentId: string) => del(`/goals/comments/${commentId}`),
  commentAttachmentUrl: (attachmentId: string) => {
    const token = localStorage.getItem("talenths_token");
    return { url: `${BASE_URL}/goals/comments/attachments/${attachmentId}/download`, token };
  },
  closeMonth: (goalId: string, month: number) => post<{ ok: boolean }>(`/goals/${goalId}/close/${month}`),
  reopenMonth: (goalId: string, month: number) => post<{ ok: boolean }>(`/goals/${goalId}/reopen/${month}`),
};

// ── Career ────────────────────────────────────────────────────────────────────

import type { CareerTrack, TeamCareerEntry, MyCareer } from "@/types/career";

export const career = {
  listTracks: () => get<CareerTrack[]>("/career/tracks"),
  createTrack: (data: { name: string; description?: string }) => post<CareerTrack>("/career/tracks", data),
  updateTrack: (id: string, data: { name: string; description?: string }) => put<CareerTrack>(`/career/tracks/${id}`, data),
  deleteTrack: (id: string) => del(`/career/tracks/${id}`),
  createLevel: (trackId: string, data: object) => post<object>(`/career/tracks/${trackId}/levels`, data),
  updateLevel: (levelId: string, data: object) => put<object>(`/career/levels/${levelId}`, data),
  deleteLevel: (levelId: string) => del(`/career/levels/${levelId}`),
  team: (includeInactive?: boolean) => get<TeamCareerEntry[]>(withInactive("/career/team", includeInactive)),
  my: () => get<MyCareer | null>("/career/my"),
  setEmployeeCareer: (userId: string, data: object) => put<{ ok: boolean }>(`/career/employee/${userId}`, data),
};

// ── PDI ───────────────────────────────────────────────────────────────────────

import type { PdiPlan, PdiAction } from "@/types/pdi";

export const pdi = {
  my: () => get<PdiPlan[]>("/pdi/my"),
  team: (includeInactive?: boolean) => get<PdiPlan[]>(withInactive("/pdi/team", includeInactive)),
  createPlan: (data: object) => post<PdiPlan>("/pdi/plans", data),
  updatePlan: (id: string, data: object) => put<PdiPlan>(`/pdi/plans/${id}`, data),
  deletePlan: (id: string) => del(`/pdi/plans/${id}`),
  addAction: (planId: string, data: object) => post<PdiAction>(`/pdi/plans/${planId}/actions`, data),
  updateAction: (actionId: string, data: object) => put<PdiAction>(`/pdi/actions/${actionId}`, data),
  deleteAction: (actionId: string) => del(`/pdi/actions/${actionId}`),
};

// ── Surveys ───────────────────────────────────────────────────────────────────

import type { Survey, SurveyAnswer, SurveyResults } from "@/types/surveys";

export const surveys = {
  list: () => get<Survey[]>("/surveys"),
  create: (data: object) => post<Survey>("/surveys", data),
  update: (id: string, data: object) => put<Survey>(`/surveys/${id}`, data),
  delete: (id: string) => del(`/surveys/${id}`),
  addQuestion: (surveyId: string, data: object) => post<Survey>(`/surveys/${surveyId}/questions`, data),
  updateQuestion: (questionId: string, data: object) => put<Survey>(`/surveys/questions/${questionId}`, data),
  deleteQuestion: (questionId: string) => del(`/surveys/questions/${questionId}`),
  respond: (surveyId: string, answers: SurveyAnswer[]) =>
    post<{ ok: boolean }>(`/surveys/${surveyId}/respond`, { answers }),
  results: (surveyId: string) => get<SurveyResults>(`/surveys/${surveyId}/results`),
};

// ── Onboarding ────────────────────────────────────────────────────────────────

import type { OnboardingTemplate, OnboardingTemplateTask, OnboardingChecklist, OnboardingChecklistTask } from "@/types/onboarding";

export const onboarding = {
  listTemplates: () => get<OnboardingTemplate[]>("/onboarding/templates"),
  createTemplate: (data: object) => post<OnboardingTemplate>("/onboarding/templates", data),
  updateTemplate: (id: string, data: object) => put<OnboardingTemplate>(`/onboarding/templates/${id}`, data),
  deleteTemplate: (id: string) => del(`/onboarding/templates/${id}`),
  addTemplateTask: (templateId: string, data: object) => post<OnboardingTemplateTask>(`/onboarding/templates/${templateId}/tasks`, data),
  updateTemplateTask: (taskId: string, data: object) => put<OnboardingTemplateTask>(`/onboarding/template-tasks/${taskId}`, data),
  deleteTemplateTask: (taskId: string) => del(`/onboarding/template-tasks/${taskId}`),
  team: (includeInactive?: boolean) =>
    get<OnboardingChecklist[]>(withInactive("/onboarding/team", includeInactive)),
  my: () => get<OnboardingChecklist | null>("/onboarding/my"),
  assign: (data: { user_id: string; template_id?: string; started_at?: string }) =>
    post<OnboardingChecklist>("/onboarding/assign", data),
  deleteChecklist: (id: string) => del(`/onboarding/checklists/${id}`),
  completeTask: (taskId: string) => put<OnboardingChecklistTask>(`/onboarding/checklist-tasks/${taskId}/complete`),
  addChecklistTask: (data: object) => post<OnboardingChecklistTask>("/onboarding/checklist-tasks", data),
};

// ── Communications ────────────────────────────────────────────────────────────

import type { Announcement, BirthdayEntry, MilestoneEntry } from "@/types/communications";

export const communications = {
  listAnnouncements: () => get<Announcement[]>("/communications/announcements"),
  createAnnouncement: (data: { title: string; content: string; category: string; status: string }) =>
    post<Announcement>("/communications/announcements", data),
  updateAnnouncement: (id: string, data: { title: string; content: string; category: string; status: string }) =>
    put<Announcement>(`/communications/announcements/${id}`, data),
  deleteAnnouncement: (id: string) => del(`/communications/announcements/${id}`),
  birthdays: () => get<BirthdayEntry[]>("/communications/birthdays"),
  milestones: () => get<MilestoneEntry[]>("/communications/milestones"),
};

// ── Workshops ─────────────────────────────────────────────────────────────────

import type { Workshop, WorkshopRegistration } from "@/types/workshops";

export const workshops = {
  list: () => get<Workshop[]>("/workshops"),
  create: (data: object) => post<Workshop>("/workshops", data),
  update: (id: string, data: object) => put<Workshop>(`/workshops/${id}`, data),
  delete: (id: string) => del(`/workshops/${id}`),
  register: (id: string) => post<{ ok: boolean }>(`/workshops/${id}/register`),
  unregister: (id: string) => del(`/workshops/${id}/register`),
  registrations: (id: string) => get<WorkshopRegistration[]>(`/workshops/${id}/registrations`),
  markAttendance: (id: string, attendance: { user_id: string; attended: boolean }[]) =>
    put<{ ok: boolean; updated: number }>(`/workshops/${id}/attendance`, { attendance }),
};

// ── Learning ──────────────────────────────────────────────────────────────────

import type { CourseCatalogItem, EmployeeCourse, TrackProgress } from "@/types/learning";

export type LearningImportResult = {
  format: "plataforma" | "padrao";
  inserted: number;
  tracks_updated: number;
  tracks_completed: number;
  errors: string[];
};

export const learning = {
  catalog: () => get<CourseCatalogItem[]>("/learning/catalog"),
  createCatalogItem: (data: { title: string; area: string; description?: string; duration_hours?: number }) =>
    post<CourseCatalogItem>("/learning/catalog", data),
  updateCatalogItem: (id: string, data: { title: string; area: string; description?: string; duration_hours?: number }) =>
    put<CourseCatalogItem>(`/learning/catalog/${id}`, data),
  deleteCatalogItem: (id: string) => del(`/learning/catalog/${id}`),
  my: () => get<EmployeeCourse[]>("/learning/my"),
  team: (includeInactive?: boolean) => get<EmployeeCourse[]>(withInactive("/learning/team", includeInactive)),
  teamTracks: (includeInactive?: boolean) =>
    get<TrackProgress[]>(withInactive("/learning/team-tracks", includeInactive)),
  myTracks: () => get<TrackProgress[]>("/learning/my-tracks"),
  addEmployeeCourse: (userId: string, data: { course_title: string; area: string; hours: number; completed_at: string; catalog_id?: string }) =>
    post<EmployeeCourse>(`/learning/employee/${userId}`, data),
  deleteEmployeeCourse: (courseId: string) => del(`/learning/employee/course/${courseId}`),
  importCsv: (file: File) => {
    const token = getToken();
    const form = new FormData();
    form.append("file", file);
    return fetch(`${BASE_URL}/learning/import-csv`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
    }).then(r => r.json()) as Promise<LearningImportResult>;
  },
};

// ── Solicitações (saída e pagar hora) ─────────────────────────────────────────

import type { HrRequestType, HrRequest, HrRequestHistoryPage, RequestCategory } from "@/types/requests";

export const requests = {
  types: () => get<HrRequestType[]>("/requests/types"),
  my: () => get<HrRequest[]>("/requests/my"),
  teamPending: () => get<HrRequest[]>("/requests/team/pending"),
  teamHistory: (params: {
    page: number; limit: number; user_id?: string; type_id?: string; status?: string; category?: RequestCategory;
  }) => {
    const qs = new URLSearchParams({ page: String(params.page), limit: String(params.limit) });
    if (params.user_id) qs.set("user_id", params.user_id);
    if (params.type_id) qs.set("type_id", params.type_id);
    if (params.status) qs.set("status", params.status);
    if (params.category) qs.set("category", params.category);
    return get<HrRequestHistoryPage>(`/requests/team/history?${qs}`);
  },
  teamPeople: () => get<{ user_id: string; name: string }[]>("/requests/team/people"),
  calendar: () => get<HrRequest[]>("/requests/calendar"),
  request: (data: object) => post<HrRequest>("/requests/request", data),
  update: (id: string, data: object) => put<HrRequest>(`/requests/${id}`, data),
  approve: (id: string, note?: string) => put<HrRequest>(`/requests/${id}/approve`, { note }),
  reject: (id: string, note?: string) => put<HrRequest>(`/requests/${id}/reject`, { note }),
  delete: (id: string) => del(`/requests/${id}`),
};

// ── Timeclock (Ponto Eletrônico) ───────────────────────────────────────────────

import type { TodayStatus, DaySummary, TeamDayResponse, TeamUserResponse, Punch, RequestsInbox, AdjustmentHistoryItem } from "@/types/timeclock";

function qs(params: Record<string, string | undefined>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
  const s = sp.toString();
  return s ? `?${s}` : "";
}

export const timeclock = {
  punch: (data: { latitude?: number; longitude?: number; note?: string }) =>
    post<Punch>("/timeclock/punch", data),
  today: () => get<TodayStatus>("/timeclock/my/today"),
  my: (params: { start_date?: string; end_date?: string } = {}) =>
    get<DaySummary[]>(`/timeclock/my${qs(params)}`),
  teamDay: (date?: string, includeInactive?: boolean) =>
    get<TeamDayResponse>(withInactive(`/timeclock/team${qs({ date })}`, includeInactive)),
  teamUser: (user_id: string, start_date?: string, end_date?: string) =>
    get<TeamUserResponse>(`/timeclock/team${qs({ user_id, start_date, end_date })}`),
  manual: (data: { user_id: string; punched_at: string; kind: "in" | "out"; note?: string }) =>
    post<Punch>("/timeclock/manual", data),
  update: (id: string, data: { punched_at?: string; kind?: "in" | "out"; note?: string }) =>
    put<Punch>(`/timeclock/${id}`, data),
  delete: (id: string) => del(`/timeclock/${id}`),
  // Solicitações
  manualSelf: (data: { punched_at: string; kind: "in" | "out"; reason: string }) =>
    post<Punch>("/timeclock/manual-self", data),
  adjust: (punchId: string, data: { requested_punched_at: string; reason: string }) =>
    post<{ id: string }>(`/timeclock/${punchId}/adjust`, data),
  requests: () => get<RequestsInbox>("/timeclock/requests"),
  confirmPunch: (id: string) => post<Punch>(`/timeclock/punches/${id}/confirm`),
  rejectPunch: (id: string) => post<Punch>(`/timeclock/punches/${id}/reject`),
  approveAdjustment: (id: string) => post<{ ok: boolean }>(`/timeclock/adjustments/${id}/approve`),
  rejectAdjustment: (id: string, note?: string) => post<{ ok: boolean }>(`/timeclock/adjustments/${id}/reject`, { note }),
  punchHistory: (id: string) => get<AdjustmentHistoryItem[]>(`/timeclock/punches/${id}/history`),
};

// ── Logs ──────────────────────────────────────────────────────────────────────

export interface AuditLog {
  id: number;
  user_id?: string;
  user_name?: string;
  method: string;
  path: string;
  action?: string;
  status_code?: number;
  ip_address?: string;
  via?: string | null;
  created_at: string;
}

export interface LogsPage {
  total: number;
  page: number;
  limit: number;
  pages: number;
  items: AuditLog[];
}

export const logs = {
  list: (params: { page?: number; limit?: number; q?: string; method?: string; status?: string }) => {
    const qs = new URLSearchParams();
    if (params.page) qs.set("page", String(params.page));
    if (params.limit) qs.set("limit", String(params.limit));
    if (params.q) qs.set("q", params.q);
    if (params.method) qs.set("method", params.method);
    if (params.status) qs.set("status", params.status);
    return get<LogsPage>(`/logs?${qs}`);
  },
};

// ── Calendar ──────────────────────────────────────────────────────────────────

import type { CalendarEvent, FeedEntry } from "@/types/calendar";

export const calendar = {
  events: () => get<CalendarEvent[]>("/calendar/events"),
  createEvent: (data: object) => post<CalendarEvent>("/calendar/events", data),
  updateEvent: (id: string, data: object) => put<CalendarEvent>(`/calendar/events/${id}`, data),
  deleteEvent: (id: string) => del(`/calendar/events/${id}`),
  feed: () => get<FeedEntry[]>("/calendar/feed"),
};

// ── Reports ───────────────────────────────────────────────────────────────────

async function downloadReport(path: string, filename: string): Promise<void> {
  const token = getToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail ?? "Erro ao gerar relatório");
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const reports = {
  collaborators: (includeInactive?: boolean) =>
    downloadReport(withInactive("/reports/collaborators", includeInactive), "colaboradores.csv"),
  requests: () => downloadReport("/reports/requests", "solicitacoes.csv"),
  benefits: () => downloadReport("/reports/benefits", "beneficios.csv"),
  pdi: () => downloadReport("/reports/pdi", "pdi.csv"),
  learning: () => downloadReport("/reports/learning", "treinamentos.csv"),
};

// ── Benefits ──────────────────────────────────────────────────────────────────

import type { BenefitCatalogItem, EmployeeBenefit, BenefitSummaryItem } from "@/types/benefits";

export const benefits = {
  catalog: () => get<BenefitCatalogItem[]>("/benefits/catalog"),
  createCatalogItem: (data: object) => post<BenefitCatalogItem>("/benefits/catalog", data),
  updateCatalogItem: (id: string, data: object) => put<BenefitCatalogItem>(`/benefits/catalog/${id}`, data),
  deleteCatalogItem: (id: string) => del(`/benefits/catalog/${id}`),
  summary: () => get<BenefitSummaryItem[]>("/benefits/summary"),
  team: () => get<EmployeeBenefit[]>("/benefits/team"),
  employee: (userId: string) => get<EmployeeBenefit[]>(`/benefits/employee/${userId}`),
  my: () => get<EmployeeBenefit[]>("/benefits/my"),
  assign: (data: object) => post<EmployeeBenefit>("/benefits/assign", data),
  updateAssignment: (id: string, data: object) => put<EmployeeBenefit>(`/benefits/assignment/${id}`, data),
  deleteAssignment: (id: string) => del(`/benefits/assignment/${id}`),
};

// ── Salary ────────────────────────────────────────────────────────────────────

import type { SalaryReference, SalaryTableEntry, SalaryPositioning } from "@/types/salary";

export const salary = {
  references: () => get<SalaryReference[]>("/salary/references"),
  createReference: (data: object) => post<SalaryReference>("/salary/references", data),
  updateReference: (id: string, data: object) => put<SalaryReference>(`/salary/references/${id}`, data),
  deleteReference: (id: string) => del(`/salary/references/${id}`),
  table: (referenceId: string) => get<SalaryTableEntry[]>(`/salary/table?reference_id=${referenceId}`),
  upsertTable: (data: object) => post<SalaryTableEntry[]>("/salary/table", data),
  updateEntry: (id: string, data: object) => put<SalaryTableEntry>(`/salary/table/${id}`, data),
  positioning: (referenceId: string) => get<SalaryPositioning[]>(`/salary/positioning?reference_id=${referenceId}`),
  updateEmployee: (profileId: string, data: object) => patch<{ ok: boolean }>(`/salary/employee/${profileId}`, data),
};

// ── Custom Tests ──────────────────────────────────────────────────────────────

export const customTests = {
  // Gestão (RH)
  list: () => get<CustomTest[]>("/tests"),
  create: (data: object) => post<CustomTest>("/tests", data),
  get: (id: string) => get<CustomTestDetail>(`/tests/${id}`),
  update: (id: string, data: object) => put<CustomTest>(`/tests/${id}`, data),
  delete: (id: string) => del(`/tests/${id}`),
  publish: (id: string) => post<CustomTest>(`/tests/${id}/publish`),
  archive: (id: string) => post<CustomTest>(`/tests/${id}/archive`),
  duplicate: (id: string) => post<CustomTest>(`/tests/${id}/duplicate`),
  stats: (id: string) => get<TestStats>(`/tests/${id}/stats`),
  attempts: (testId: string, includeInactive?: boolean) =>
    get<TestAttempt[]>(withInactive(`/tests/${testId}/attempts`, includeInactive)),
  getAttempt: (attemptId: string) => get<TestAttemptDetail>(`/tests/attempts/${attemptId}`),
  evaluate: (attemptId: string, data: object) => post<TestAttempt>(`/tests/attempts/${attemptId}/evaluate`, data),
  assignments: (testId: string, includeInactive?: boolean) =>
    get<TestAssignment[]>(withInactive(`/tests/${testId}/assignments`, includeInactive)),
  assign: (testId: string, data: object) => post<TestAssignment>(`/tests/${testId}/assignments`, data),
  deleteAssignment: (testId: string, assignmentId: string) => del(`/tests/${testId}/assignments/${assignmentId}`),
  // Perguntas
  addQuestion: (testId: string, data: object) => post<TestQuestion>(`/tests/${testId}/questions`, data),
  reorderQuestions: (testId: string, question_ids: string[]) =>
    put<{ reordered: number }>(`/tests/${testId}/questions/reorder`, { question_ids }),
  updateQuestion: (questionId: string, data: object) => put<TestQuestion>(`/tests/questions/${questionId}`, data),
  deleteQuestion: (questionId: string) => del(`/tests/questions/${questionId}`),
  // Opções
  addOption: (questionId: string, data: object) => post<TestOption>(`/tests/questions/${questionId}/options`, data),
  updateOption: (optionId: string, data: object) => put<TestOption>(`/tests/options/${optionId}`, data),
  deleteOption: (optionId: string) => del(`/tests/options/${optionId}`),
  // Colaborador
  available: () => get<CustomTest[]>("/tests/available"),
  getForTaking: (id: string) => get<TakeTestDetail>(`/tests/${id}/take`),
  start: (testId: string) => post<TestAttempt>(`/tests/${testId}/start`),
  myAttempts: () => get<TestAttempt[]>("/tests/my-attempts"),
  myAttemptDetail: (attemptId: string) => get<TestAttemptDetail>(`/tests/my-attempts/${attemptId}`),
  respond: (attemptId: string, responses: object[]) =>
    post<{ saved: number }>(`/tests/attempts/${attemptId}/respond`, { responses }),
  submit: (attemptId: string) => post<TestAttempt>(`/tests/attempts/${attemptId}/submit`),
};

export interface CustomTest {
  id: string;
  company_id: string;
  created_by: string;
  title: string;
  description: string | null;
  instructions: string | null;
  scoring_mode: "auto" | "manual" | "mixed";
  is_public: boolean;
  max_attempts: number | null;
  time_limit_min: number | null;
  pass_score: number | null;
  total_points: number;
  status: "draft" | "published" | "archived";
  created_at: string;
  updated_at: string;
  question_count?: number;
  attempt_count?: number;
}

export interface TestOption {
  id: string;
  question_id: string;
  order_index: number;
  text: string;
  is_correct: boolean;
  point_value: number;
  created_at: string;
}

export interface TestQuestion {
  id: string;
  test_id: string;
  order_index: number;
  question_type: "single_choice" | "multiple_choice" | "true_false" | "checklist" | "scale" | "open_text";
  text: string;
  explanation: string | null;
  is_required: boolean;
  points: number;
  scale_min: number | null;
  scale_max: number | null;
  scale_labels: Record<string, string> | null;
  created_at: string;
  options: TestOption[];
}

export interface CustomTestDetail extends CustomTest {
  questions: TestQuestion[];
}

// Versão para quem responde: o backend não envia gabarito nem explicação.
export type TakeTestOption = Pick<TestOption, "id" | "order_index" | "text">;

export interface TakeTestQuestion
  extends Pick<
    TestQuestion,
    "id" | "order_index" | "question_type" | "text" | "is_required" | "points" | "scale_min" | "scale_max" | "scale_labels"
  > {
  options: TakeTestOption[];
}

export interface TakeTestDetail
  extends Pick<CustomTest, "id" | "title" | "description" | "instructions" | "time_limit_min" | "max_attempts" | "scoring_mode"> {
  questions: TakeTestQuestion[];
}

export interface TestAttempt {
  deactivated_at?: string | null;
  id: string;
  test_id: string;
  user_id: string;
  attempt_number: number;
  status: "in_progress" | "submitted" | "evaluated";
  started_at: string;
  submitted_at: string | null;
  evaluated_at: string | null;
  auto_score: number | null;
  manual_score: number | null;
  final_score: number | null;
  passed: boolean | null;
  hr_feedback: string | null;
  test_title?: string;
  scoring_mode?: string;
  pass_score?: number | null;
  collaborator_name?: string;
}

export interface TestResponse {
  id: string;
  attempt_id: string;
  question_id: string;
  selected_option_ids: string[] | null;
  text_response: string | null;
  scale_value: number | null;
  boolean_response: boolean | null;
  auto_points: number | null;
  manual_points: number | null;
  hr_comment: string | null;
  question_text: string;
  question_type: string;
  points: number;
  order_index: number;
  options?: TestOption[];
}

export interface TestAttemptDetail extends TestAttempt {
  responses: TestResponse[];
  total_points?: number;
  collaborator_name?: string;
}

export interface TestStats {
  total_attempts: number;
  in_progress: number;
  submitted: number;
  evaluated: number;
  approved: number;
  avg_score: number | null;
  min_score: number | null;
  max_score: number | null;
}

export interface TestAssignment {
  deactivated_at?: string | null;
  id: string;
  test_id: string;
  user_id: string | null;
  department_id: string | null;
  user_name: string | null;
  department_name: string | null;
  created_at: string;
}

// ── Feedbacks ─────────────────────────────────────────────────────────────────

export type FeedbackRequest = {
  id: string;
  title: string;
  question: string;
  target_type: 'all' | 'department' | 'individual';
  target_department_id?: string;
  target_user_id?: string;
  target_name?: string;
  created_at: string;
  created_by_name?: string;
  response_count?: number;
  has_responded?: boolean;
  my_rating?: number;
  my_comment?: string;
};

export type FeedbackResponse = {
  id: string;
  user_id: string;
  user_name: string;
  rating: number;
  comment?: string;
  created_at: string;
};

export const feedbacks = {
  list: () => get<FeedbackRequest[]>("/feedbacks"),
  create: (data: { title: string; question: string; target_type: string; target_department_id?: string; target_user_id?: string }) =>
    post<FeedbackRequest>("/feedbacks", data),
  getResponses: (id: string) => get<FeedbackResponse[]>(`/feedbacks/${id}/responses`),
  listMy: () => get<FeedbackRequest[]>("/feedbacks/my"),
  respond: (id: string, data: { rating: number; comment?: string }) =>
    post<void>(`/feedbacks/${id}/respond`, data),
};

// ── Documents ─────────────────────────────────────────────────────────────────

export type Document = {
  id: string;
  title: string;
  original_name: string;
  file_size: number;
  mime_type: string;
  target_type: 'general' | 'department' | 'individual';
  target_department_id?: string;
  target_user_id?: string;
  target_name?: string;
  uploaded_by_name?: string;
  created_at: string;
};

export const documents = {
  list: () => get<Document[]>("/documents"),
  listMy: () => get<Document[]>("/documents/my"),
  upload: async (formData: FormData): Promise<Document> => {
    const token = localStorage.getItem("talenths_token");
    const res = await fetch(`${BASE_URL}/documents/upload`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error((err as { detail?: string }).detail ?? `HTTP ${res.status}`);
    }
    return res.json();
  },
  downloadUrl: (id: string) => {
    const token = localStorage.getItem("talenths_token");
    return { url: `${BASE_URL}/documents/${id}/download`, token };
  },
  delete: (id: string) => del(`/documents/${id}`),
};

// ── Vídeos internos ───────────────────────────────────────────────────────────

export type ViewerStatus = "pendente" | "em_andamento" | "concluido" | "atrasado";

export type VideoRules = { all: boolean; department_ids: string[]; user_ids: string[] };

export type AdminVideo = {
  id: string;
  title: string;
  duration_seconds: number;
  due_days: number | null;
  archived_at: string | null;
  created_at: string;
  required_count: number;
  completed_count: number;
  overdue_count: number;
  /** Position in the RH list among active videos; null when archived. */
  order: number | null;
};

export type ViewerRow = {
  deactivated_at?: string | null;
  user_id: string | null;
  name: string | null;
  department: string | null;
  status: ViewerStatus;
  progress_pct: number;
  completed_at: string | null;
  assigned_at: string;
  due_at: string | null;
  registered_by_hr?: boolean;
};

export type VideoCore = {
  id: string;
  title: string;
  description: string | null;
  file_size: number;
  duration_seconds: number;
  due_days: number | null;
  file_version: number;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
};

export type AdminVideoDetail = {
  video: VideoCore;
  rules: VideoRules;
  required: ViewerRow[];
  voluntary: ViewerRow[];
  former: ViewerRow[];
};

export type MyVideo = {
  id: string;
  title: string;
  description: string | null;
  duration_seconds: number;
  status: ViewerStatus;
  progress_pct: number;
  due_at: string | null;
  completed_at: string | null;
  max_watched_s?: number;
  /** Number in the RH list, the same for everyone (only in the list). */
  order?: number;
};

export type UploadStart = { upload_id: string; part_size: number; parts: number };
export type UploadComplete = { upload_id: string; duration_seconds: number; file_size: number };
export type CreateVideoInput = {
  upload_id: string;
  title: string;
  description?: string | null;
  due_days?: number | null;
  rules: VideoRules;
};
export type UpdateVideoInput = {
  title?: string;
  description?: string | null;
  due_days?: number | null;
  rules?: VideoRules;
};

export class ProgressRejected extends Error {
  constructor(public maxWatched: number) {
    super("Avanço além do assistido.");
    this.name = "ProgressRejected";
  }
}

export interface TourProgress {
  tour: string;
  version: number;
  step: number;
  started_at: string | null;
  completed_at: string | null;
  dismissed_at: string | null;
  invites_declined: number;
}

export interface TourAdoptionRow {
  user_id: string;
  name: string;
  email: string | null;
  department_id: string | null;
  department: string | null;
  audience: "collaborator" | "manager";
  tour: string;
  version: number | null;
  step: number | null;
  started_at: string | null;
  completed_at: string | null;
  status: "completed" | "in_progress" | "not_started";
}

export const tour = {
  list: () => get<TourProgress[]>("/tour/progress"),
  adoption: () => get<TourAdoptionRow[]>("/tour/adoption"),
  advance: (id: string, version: number, step: number) =>
    put<TourProgress>(`/tour/progress/${encodeURIComponent(id)}`, { version, step }),
  complete: (id: string, version: number) =>
    post<TourProgress>(`/tour/progress/${encodeURIComponent(id)}/complete`, { version }),
};

export const videos = {
  start: (total_size: number) => post<UploadStart>("/videos/uploads", { total_size }),
  complete: (uploadId: string) => post<UploadComplete>(`/videos/uploads/${encodeURIComponent(uploadId)}/complete`),
  cancel: (uploadId: string) => del(`/videos/uploads/${encodeURIComponent(uploadId)}`),
  create: (data: CreateVideoInput) => post<VideoCore>("/videos", data),
  listAdmin: () => get<AdminVideo[]>("/videos/admin"),
  getAdmin: (id: string, includeInactive?: boolean) =>
    get<AdminVideoDetail>(withInactive(`/videos/${encodeURIComponent(id)}/admin`, includeInactive)),
  update: (id: string, data: UpdateVideoInput) => patch<VideoCore>(`/videos/${encodeURIComponent(id)}`, data),
  removeViewer: (id: string, userId: string) =>
    post<{ ok: boolean }>(`/videos/${encodeURIComponent(id)}/viewers/${encodeURIComponent(userId)}/remove`),
  registerCompletion: (id: string, userId: string, completedOn: string) =>
    post<{ ok: boolean }>(
      `/videos/${encodeURIComponent(id)}/viewers/${encodeURIComponent(userId)}/complete`,
      { completed_on: completedOn },
    ),
  undoCompletion: (id: string, userId: string) =>
    post<{ ok: boolean }>(`/videos/${encodeURIComponent(id)}/viewers/${encodeURIComponent(userId)}/uncomplete`),
  replaceFile: (id: string, upload_id: string, mode: "keep_completed" | "reset_all") =>
    post<VideoCore>(`/videos/${encodeURIComponent(id)}/replace-file`, { upload_id, mode }),
  archive: (id: string) => post<VideoCore>(`/videos/${encodeURIComponent(id)}/archive`),
  unarchive: (id: string) => post<VideoCore>(`/videos/${encodeURIComponent(id)}/unarchive`),
  remove: (id: string) => del(`/videos/${encodeURIComponent(id)}`),
  move: (id: string, direction: "up" | "down") =>
    post<void>(`/videos/${encodeURIComponent(id)}/move`, { direction }),
  listMine: () => get<{ required: MyVideo[]; library: MyVideo[] }>("/videos/mine"),
  get: (id: string) => get<MyVideo & { max_watched_s: number }>(`/videos/${encodeURIComponent(id)}`),
  streamUrl: async (id: string) => {
    const { url } = await post<{ url: string }>(`/videos/${encodeURIComponent(id)}/stream-token`);
    return `${BASE_URL}${url}`;
  },
  reportProgress: async (id: string, position_s: number) => {
    const token = getToken();
    const res = await fetch(`${BASE_URL}/videos/${encodeURIComponent(id)}/progress`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ position_s }),
    });
    if (res.status === 409) {
      const body = await res.json().catch(() => ({}));
      throw new ProgressRejected(Number((body as { max_watched_s?: number }).max_watched_s ?? 0));
    }
    if (res.status === 401) {
      clearToken();
      window.location.href = "/login";
      throw new Error("Sessão expirada");
    }
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error((err as { detail?: string }).detail ?? "Erro na requisição");
    }
    return res.json() as Promise<{ max_watched_s: number; completed: boolean }>;
  },
  // Fire-and-forget for pagehide: keepalive lets the request outlive the page; no 401 redirect.
  reportProgressKeepalive: (id: string, position_s: number) => {
    const token = getToken();
    void fetch(`${BASE_URL}/videos/${encodeURIComponent(id)}/progress`, {
      method: "POST",
      keepalive: true,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ position_s }),
    }).catch(() => undefined);
  },
};

// ── Notifications ─────────────────────────────────────────────────────────────

export const notifications = {
  list: () => get<Record<string, unknown>[]>("/notifications"),
  markRead: (id: string) => patch(`/notifications/${id}/read`),
  delete: (id: string) => del(`/notifications/${id}`),
};

import type {
  BingoGame, BingoGameDetail, BingoMyGame, BingoMyGameSummary, BingoWinnerInfo, DrawResult, TiebreakResult,
} from "@/types/bingo";
export const bingo = {
  listGames: () => get<BingoGame[]>("/bingo/games"),
  createGame: (data: {
    name: string; number_pool: number; winners_target: number; near_threshold: number;
    card_mode: "named" | "numbered"; winner_mode: "auto" | "manual"; card_count?: number; participant_user_ids?: string[];
  }) =>
    post<BingoGame>("/bingo/games", data),
  updateGame: (id: string, data: { winner_mode?: "auto" | "manual"; winners_target?: number; near_threshold?: number }) =>
    patch<BingoGame>(`/bingo/games/${id}`, data),
  markWinner: (id: string, cardId: string) => post<BingoWinnerInfo>(`/bingo/games/${id}/winners`, { card_id: cardId }),
  getGame: (id: string) => get<BingoGameDetail>(`/bingo/games/${id}`),
  start: (id: string) => post<{ ok: boolean }>(`/bingo/games/${id}/start`),
  draw: (id: string) => post<DrawResult>(`/bingo/games/${id}/draw`),
  tiebreak: (id: string) => post<TiebreakResult>(`/bingo/games/${id}/tiebreak`),
  cancel: (id: string) => post<{ ok: boolean }>(`/bingo/games/${id}/cancel`),
  deleteGame: (id: string) => del(`/bingo/games/${id}`),
  removeCard: (gameId: string, cardId: string) => del(`/bingo/games/${gameId}/cards/${cardId}`),
  my: () => get<BingoMyGameSummary[]>("/bingo/my"),
  myGame: (id: string) => get<BingoMyGame>(`/bingo/my/${id}`),
};
