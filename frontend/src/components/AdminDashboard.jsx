import React, { useState, useEffect, useCallback, useMemo, useRef, memo } from 'react';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import { 
  BarChart3, Users, FileText, Mail, RefreshCw, Trash2, UserMinus,
  Zap, 
  Send, Clock, AlertCircle, CheckCircle, Loader2, ArrowLeft,
  Newspaper, TrendingUp, Lock, LogOut, Facebook, Calendar as CalendarIcon,
  X, Check, Twitter, PlusCircle, Edit, Image as ImageIcon,
  Archive, RotateCcw, Filter, ChevronDown, ChevronRight, ShoppingBag,
  Star, ExternalLink, Link as LinkIcon, PoundSterling, Briefcase, MapPin, Building2,
  Sun, AlertTriangle, Bell, Search, Download, History, Eye, Trash, CheckSquare, Square
} from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Badge } from './ui/badge';
import { toast } from "../hooks/use-toast";
import { getApiUrl } from "../utils/api";
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from './ui/dropdown-menu';
import { Calendar } from './ui/calendar';
import { buildArticleUrl } from '../utils/articleUrl';
import { getArticleImageDimensions } from '../utils/articleImageDimensions';
import { getPrimaryLocationLabel, primaryLocationEditorState, primaryLocationConfirmationBasis,
  geographyReviewBasis, geographyReviewBudgetError, geographyReviewDigest, getGeographySuggestion } from '../utils/articlePrimaryLocation';
import { CATEGORY_HUBS, getCategoryDisplayLabel } from '../config/publicHubs';
import { runBulkArchive } from '../services/adminBulkArchive';
import {
  archiveSelectedArticles,
  formatImportCompletion,
  removeArchivedSelection,
} from '../services/adminArticleActions';
import ManualReviewEditorialMetadata from './ManualReviewEditorialMetadata';
import SocialPublishingDialog from './admin/SocialPublishingDialog';
import AdminAnalyticsPanel from './admin/AdminAnalyticsPanel';
import OperationalActivityPanel from './admin/OperationalActivityPanel';

// Memoized stat card for performance
const StatCard = memo(({ title, value, icon: Icon, color }) => (
  <Card className="dark:bg-gray-800 dark:border-gray-700">
    <CardContent className="pt-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs sm:text-sm font-medium text-muted-foreground dark:text-gray-400">{title}</p>
          <p className="text-2xl sm:text-3xl font-bold text-foreground dark:text-white">{value}</p>
        </div>
        <div className={`h-10 w-10 sm:h-12 sm:w-12 ${color} rounded-full flex items-center justify-center`}>
          <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
        </div>
      </div>
    </CardContent>
  </Card>
));

StatCard.displayName = 'StatCard';
// Token storage key
const TOKEN_KEY = 'cheshire_admin_token';
const ARTICLE_CATEGORY_FILTERS = [
  { id: 'all', label: 'All' },
  ...CATEGORY_HUBS.map(({ slug, label }) => ({ id: slug, label })),
  { id: 'other', label: 'Legacy / Other' },
];
const articleCategoryFilterId = (category) => CATEGORY_HUBS.find(
  ({ canonicalCategory, aliases }) => category === canonicalCategory || aliases.includes(category)
)?.slug || 'other';
const ADMIN_MANAGEMENT_AREAS = [
  { id: 'overview', label: 'Overview', tab: 'overview', testId: 'tab-overview', icon: BarChart3 },
  { id: 'editorial', label: 'Editorial', tab: 'articles', testId: 'tab-articles', icon: FileText },
  { id: 'newsletter', label: 'Newsletter', tab: 'subscribers', testId: 'tab-subscribers', icon: Users },
  { id: 'commercial', label: 'Commercial', tab: 'commercial', testId: 'section-commercial', icon: PoundSterling },
  { id: 'analytics', label: 'Analytics', tab: 'analytics', testId: 'tab-analytics', icon: TrendingUp },
  { id: 'advanced', label: 'Advanced Tools', tab: 'advanced', testId: 'section-advanced', icon: Lock },
];
const ADMIN_AREA_BY_TAB = {
  overview: 'overview', articles: 'editorial', 'manual-review': 'editorial', archive: 'editorial',
  subscribers: 'newsletter', digest: 'newsletter', 'email-analytics': 'newsletter',
  commercial: 'commercial', advertising: 'commercial', affiliates: 'commercial', jobs: 'commercial',
  analytics: 'analytics', advanced: 'advanced', newsimport: 'advanced', 'legacy-operations': 'advanced',
};
const MANUAL_REVIEW_PAGE_SIZE = 100;
const QUICK_ACTION_BUTTON_LAYOUT = 'min-h-12 h-auto px-2 py-2 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-xs sm:text-sm text-center leading-tight whitespace-normal';
const CANONICAL_NEWSLETTER_MANAGEMENT_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const ADMIN_DATE_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Europe/London',
});
const ADMIN_TIME_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'Europe/London',
});

const formatAdminArticleDate = (values, includeTime = false) => {
  for (const value of values) {
    if (!value) continue;
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) continue;

    const formattedDate = ADMIN_DATE_FORMATTER.format(date);
    return includeTime
      ? `${formattedDate} · ${ADMIN_TIME_FORMATTER.format(date)}`
      : formattedDate;
  }
  return 'Date unavailable';
};

const appendUniqueManualReviewArticles = (existingArticles, incomingArticles) => {
  const seenIds = new Set();

  return [...existingArticles, ...incomingArticles].filter((article) => {
    const articleId = String(article?.id || '');
    if (!articleId) return true;
    if (seenIds.has(articleId)) return false;
    seenIds.add(articleId);
    return true;
  });
};

const AdminDashboard = ({ onBack }) => {
  const [stats, setStats] = useState(null);
  const [subscribers, setSubscribers] = useState([]);
  const [articles, setArticles] = useState([]);
  const currentAdminArticleSearchRef = useRef(null);
  const adminArticleRequestRef = useRef(0);
  const adminArticleQueryRef = useRef('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const activeArea = ADMIN_AREA_BY_TAB[activeTab] || 'overview';
  const manualReviewSectionRef = useRef(null);
  const manualReviewHandoffRef = useRef(0);
  const publishedRowConfirmationTriggerRef = useRef(null);
  
  // Sub-tab navigation state
  const [articleSubTab, setArticleSubTab] = useState('all');
  const [subscriberSubTab, setSubscriberSubTab] = useState('active');
  const [jobSubTab, setJobSubTab] = useState('active');
  const [digestSubTab, setDigestSubTab] = useState('daily');
  
  // Confirmation dialog state
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    title: '',
    description: '',
    action: null,
    variant: 'default', // 'default', 'destructive', 'warning'
    confirmText: 'Confirm',
    cancelText: 'Cancel'
  });
  
  // Bulk selection state
  const [selectedArticles, setSelectedArticles] = useState(new Set());
  const [selectedManualReviewArticles, setSelectedManualReviewArticles] = useState(new Set());
  const [selectedSubscribers, setSelectedSubscribers] = useState(new Set());
  const [selectedJobs, setSelectedJobs] = useState(new Set());
  
  // Search and filter state
  const [articleSearch, setArticleSearch] = useState('');
  const [subscriberSearch, setSubscriberSearch] = useState('');
  const [jobSearch, setJobSearch] = useState('');
  const selectedLoadedArticleIds = new Set(articles.filter(article => selectedArticles.has(article.id)).map(article => article.id));
  const selectedVisibleArticleIds = new Set(articles.filter(article => selectedArticles.has(article.id)
    && (articleSubTab === 'all' || articleCategoryFilterId(article.category) === articleSubTab)).map(article => article.id));
  
  // Email history state
  const [emailHistory, setEmailHistory] = useState([]);

  // Advertising leads state
  const [advertiserLeads, setAdvertiserLeads] = useState([]);
  const [advertiserLeadsLoading, setAdvertiserLeadsLoading] = useState(false);
  const [sponsoredPlacements, setSponsoredPlacements] = useState([]);
  const [sponsoredPlacementsLoading, setSponsoredPlacementsLoading] = useState(false);
  const [sponsoredPlacementForm, setSponsoredPlacementForm] = useState({
    placement: "article_both",
    package_tier: "Local Starter",
    sponsor_name: "",
    title: "",
    description: "",
    target_url: "",
    image_url: "",
    cta_text: "Learn more",
    active: true,
    source_lead_id: "",
    campaign_id: ""
  });
  const [editingSponsoredPlacementSlug, setEditingSponsoredPlacementSlug] = useState("");
  
  // Email analytics state
  const [emailAnalytics, setEmailAnalytics] = useState(null);
  const [emailAnalyticsLoading, setEmailAnalyticsLoading] = useState(false);
  // Manual campaign email state
  const [campaignSubject, setCampaignSubject] = useState('Cheshire Today update');
  const [campaignHtml, setCampaignHtml] = useState('');
  const [campaignText, setCampaignText] = useState('');
  const [campaignTestEmail, setCampaignTestEmail] = useState('news@cheshiretoday.co.uk');

  
  // Activity log state
  const [activityLog, setActivityLog] = useState([]);
  
  // News import state
  const [importLoading, setImportLoading] = useState(false);
  const [importResult, setImportResult] = useState(null);
  
  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [authChecking, setAuthChecking] = useState(true);

  const [socialPublishingArticle, setSocialPublishingArticle] = useState(null);
  
  // Read-only first-party analytics state
  const [analyticsSummary, setAnalyticsSummary] = useState(null);
  const [analyticsPeriod, setAnalyticsPeriod] = useState('week');
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsError, setAnalyticsError] = useState(false);
  const analyticsRequestRef = useRef(0);
  
  // Archive and article management state
  const [archivedArticles, setArchivedArticles] = useState([]);
  const [archivedArticleSearch, setArchivedArticleSearch] = useState('');
  const [archivedArticleTotal, setArchivedArticleTotal] = useState(0);
  const [archivedArticlesLoading, setArchivedArticlesLoading] = useState(false);
  const [manualReviewArticles, setManualReviewArticles] = useState([]);
  const [manualReviewTotal, setManualReviewTotal] = useState(0);
  const [manualReviewNextOffset, setManualReviewNextOffset] = useState(0);
  const [manualReviewInitialLoading, setManualReviewInitialLoading] = useState(false);
  const [manualReviewLoadMoreLoading, setManualReviewLoadMoreLoading] = useState(false);
  const [manualReviewInitialError, setManualReviewInitialError] = useState('');
  const [manualReviewLoadMoreError, setManualReviewLoadMoreError] = useState('');
  const manualReviewRequestInFlightRef = useRef(false);
  const manualReviewRefreshPendingRef = useRef(false);
  const [articleStats, setArticleStats] = useState(null);
  const [dateFilter, setDateFilter] = useState({ start: '', end: '' });
  const [articlesPage, setArticlesPage] = useState(0);
  const [hasMoreArticles, setHasMoreArticles] = useState(true);
  
  // Job Board state
  const [jobs, setJobs] = useState([]);
  const [showAddJob, setShowAddJob] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [jobForm, setJobForm] = useState({
    title: '', company: '', location: 'Macclesfield', job_type: 'Full-time',
    salary: '', description: '', requirements: '', category: 'Other',
    apply_url: '', apply_email: ''
  });
  const [jobOptions, setJobOptions] = useState({ locations: [], categories: [], job_types: [] });

  // Manual Article Creation state
  const [showAddArticle, setShowAddArticle] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [articleEditorOrigin, setArticleEditorOrigin] = useState(null);
  const [openAIRewriteDiagnostics, setOpenAIRewriteDiagnostics] = useState(null);
  const [articleForm, setArticleForm] = useState({
    title: '',
    summary: '',
    content: '',
    category: 'Local News',
    image: '',
    image_dimensions: null,
    author: 'Cheshire Today',
    source: '',
    source_url: '',
    tags: '',
    featured: false,
    scope: 'cheshire'
  });
  const [articleSubmitting, setArticleSubmitting] = useState(false);
  const [primaryLocationEditor, setPrimaryLocationEditor] = useState(() => primaryLocationEditorState(null));
  const primaryLocationBasis = primaryLocationConfirmationBasis(articleForm, primaryLocationEditor.kind, primaryLocationEditor.label);
  const primaryLocationConfirmed = primaryLocationEditor.action === 'confirm' && primaryLocationEditor.basis === primaryLocationBasis;
  const [editorGeography, setEditorGeography] = useState(null);
  const geographyRequestRef = useRef(0);
  const geographyContextRef = useRef({ value: '', version: 0 });
  const geographyBasis = geographyReviewBasis(articleForm);
  const geographyContext = JSON.stringify([showAddArticle, editingArticle?.id, geographyBasis, primaryLocationEditor]);
  if (geographyContextRef.current.value !== geographyContext) {
    geographyContextRef.current = { value: geographyContext, version: geographyContextRef.current.version + 1 };
  }
  const visibleGeography = editorGeography?.basis === geographyBasis &&
    (editorGeography.context === undefined || editorGeography.context === geographyContextRef.current.version) ? editorGeography : null;
  const [geographyBinding, setGeographyBinding] = useState(null);
  const geographyAssessment = visibleGeography?.assessment;
  useEffect(() => {
    let current = true;
    setGeographyBinding(null);
    if (geographyAssessment) geographyReviewDigest(geographyBasis).then(digest => {
      if (current) setGeographyBinding({ assessment: geographyAssessment, basis: geographyBasis, digest });
    }).catch(() => { if (current) setGeographyBinding({ assessment: geographyAssessment, basis: geographyBasis, digest: '' }); });
    return () => { current = false; };
  }, [geographyAssessment, geographyBasis]);
  const geographyDigest = geographyBinding?.assessment === geographyAssessment && geographyBinding?.basis === geographyBasis ? geographyBinding.digest : '';
  const boundGeographyAssessment = geographyDigest && geographyAssessment?.metadata?.content_digest === geographyDigest ? geographyAssessment : null;
  const geographySuggestion = getGeographySuggestion(boundGeographyAssessment, geographyDigest);

  const handleEditorAIReview = async () => {
    const request = ++geographyRequestRef.current;
    const context = geographyContextRef.current.version;
    const basis = geographyBasis;
    const error = geographyReviewBudgetError(articleForm);
    if (error) { setEditorGeography({ basis, context, error }); return; }
    setEditorGeography({ basis, context, loading: true });
    const current = () => geographyRequestRef.current === request && geographyContextRef.current.version === context;
    try {
      const payload = Object.fromEntries(['title', 'summary', 'content', 'source_url', 'source', 'category'].map(key => [key, articleForm[key] || '']));
      const response = await fetch(`${getApiUrl()}/api/admin/articles/ai-review-preview`, {
        method: 'POST', headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!current()) return;
      if (!response.ok || !data.success) throw new Error(typeof data.detail === 'string' ? data.detail : 'Review unavailable. No article or location was changed.');
      setEditorGeography({ basis, context, assessment: data.review?.geography_assessment });
    } catch (failure) {
      if (current()) setEditorGeography({ basis, context, error: failure.message || 'Review failed. No article or location was changed.' });
    }
  };

  // Affiliate Product Management state
  const [affiliateProducts, setAffiliateProducts] = useState([]);
  const [affiliateCategories, setAffiliateCategories] = useState([]);
  const [showAddAffiliate, setShowAddAffiliate] = useState(false);
  const [editingAffiliate, setEditingAffiliate] = useState(null);
  const [affiliateForm, setAffiliateForm] = useState({
    name: '',
    price: '',
    url: '',
    image: '',
    category: 'default',
    rating: 4.5,
    active: true
  });
  const [affiliateSubmitting, setAffiliateSubmitting] = useState(false);

  const AFFILIATE_CATEGORIES = [
    'Local News', 'UK News', 'Business', 'Tech', 'Sports', 
    'Health', 'Education'
  ];
  const ARTICLE_CATEGORIES = [
    { value: 'Local News', label: 'Local' },
    { value: 'UK News', label: 'UK' },
    { value: 'Business', label: 'Business' },
    { value: 'Finance', label: 'Finance' },
    { value: 'Tech', label: 'AI & Tech' },
  ];
  const LEGACY_ARTICLE_CATEGORIES = ['Sports', 'Health', 'Education'];
  const hasHistoricalArticleCategory = typeof articleForm.category === 'string'
    && articleForm.category !== ''
    && !ARTICLE_CATEGORIES.some(option => option.value === articleForm.category)
    && !LEGACY_ARTICLE_CATEGORIES.includes(articleForm.category);

  // Helper function to show confirmation dialog
  const showConfirmation = useCallback((options) => {
    return new Promise((resolve) => {
      setConfirmDialog({
        open: true,
        title: options.title || 'Confirm Action',
        description: options.description || 'Are you sure you want to proceed?',
        variant: options.variant || 'default',
        confirmText: options.confirmText || 'Confirm',
        cancelText: options.cancelText || 'Cancel',
        action: () => {
          setConfirmDialog(prev => ({ ...prev, open: false }));
          resolve(true);
        },
        onCancel: () => {
          setConfirmDialog(prev => ({ ...prev, open: false }));
          resolve(false);
        }
      });
    });
  }, []);

  // Helper function to log admin activity
  const logActivity = useCallback((action, details) => {
    const entry = {
      id: Date.now(),
      action,
      details,
      timestamp: new Date().toISOString(),
      user: 'Admin'
    };
    setActivityLog(prev => [entry, ...prev].slice(0, 100)); // Keep last 100 entries
  }, []);

  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  }, []);

  const fetchAdvertiserLeads = useCallback(async () => {
    setAdvertiserLeadsLoading(true);
    try {
      const res = await fetch(`${getApiUrl()}/api/admin/advertiser-leads?limit=100`, {
        headers: getAuthHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        setAdvertiserLeads(data.leads || []);
      } else {
        toast({ title: "Failed to load advertising leads", variant: "destructive" });
      }
    } catch (error) {
      console.error("Error fetching advertiser leads:", error);
      toast({ title: "Error loading advertising leads", variant: "destructive" });
    } finally {
      setAdvertiserLeadsLoading(false);
    }
  }, [getAuthHeaders]);

  const fetchSponsoredPlacements = useCallback(async () => {
    setSponsoredPlacementsLoading(true);
    try {
      const res = await fetch(`${getApiUrl()}/api/admin/sponsored-placements?limit=100`, {
        headers: getAuthHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        setSponsoredPlacements(data.placements || []);
      } else {
        toast({ title: "Failed to load sponsored placements", variant: "destructive" });
      }
    } catch (error) {
      console.error("Error fetching sponsored placements:", error);
      toast({ title: "Error loading sponsored placements", variant: "destructive" });
    } finally {
      setSponsoredPlacementsLoading(false);
    }
  }, [getAuthHeaders]);

  const sponsoredPlacementReport = React.useMemo(() => {
    const rows = Array.isArray(sponsoredPlacements) ? sponsoredPlacements : [];
    const now = Date.now();
    const active = rows.filter((placement) => placement.active && (!placement.ends_at || Date.parse(placement.ends_at) >= now)).length;
    const impressions = rows.reduce((sum, placement) => sum + Number(placement.impression_count || 0), 0);
    const clicks = rows.reduce((sum, placement) => sum + Number(placement.click_count || 0), 0);
    const ctr = impressions > 0 ? ((clicks / impressions) * 100).toFixed(2) : "0.00";
    return { active, impressions, clicks, ctr };
  }, [sponsoredPlacements]);

  const exportSponsoredPlacementsCsv = useCallback(() => {
    const rows = Array.isArray(sponsoredPlacements) ? sponsoredPlacements : [];
    if (rows.length === 0) {
      toast({ title: "No sponsored placements to export", variant: "destructive" });
      return;
    }

    const escapeCsv = (value) => `"${String(value ?? "").replace(/"/g, "\"\"")}"`;
    const headers = ["Sponsor", "Title", "Placement", "Package", "Status", "Starts", "Expires", "Impressions", "Clicks", "CTR", "Target URL", "Campaign ID", "Slug"];
    const lines = rows.map((placement) => {
      const impressions = Number(placement.impression_count || 0);
      const clicks = Number(placement.click_count || 0);
      const ctr = impressions > 0 ? ((clicks / impressions) * 100).toFixed(2) + "%" : "0.00%";
      const status = placement.ends_at && Date.parse(placement.ends_at) < Date.now() ? "expired" : placement.active ? "active" : "inactive";
      return [
        placement.sponsor_name,
        placement.title,
        placement.placement,
        placement.package_tier,
        status,
        placement.starts_at ? new Date(placement.starts_at).toLocaleDateString("en-GB") : "",
        placement.ends_at ? new Date(placement.ends_at).toLocaleDateString("en-GB") : "",
        impressions,
        clicks,
        ctr,
        placement.target_url,
        placement.campaign_id,
        placement.slug,
      ].map(escapeCsv).join(",");
    });

    const csv = [headers.map(escapeCsv).join(","), ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `cheshire-today-sponsored-placements-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast({ title: "Sponsored placements CSV exported" });
  }, [sponsoredPlacements]);

  const saveSponsoredPlacement = useCallback(async (event) => {
    event.preventDefault();

    const sponsorName = String(sponsoredPlacementForm.sponsor_name || "").trim();
    const placementChoice = String(sponsoredPlacementForm.placement || "both").trim();
    const packageTier = String(sponsoredPlacementForm.package_tier || "Local Starter").trim();
    const targetUrl = String(sponsoredPlacementForm.target_url || "").trim();

    if (!sponsorName || !sponsoredPlacementForm.title || !targetUrl) {
      toast({ title: "Sponsor name, advert title and target URL are required", variant: "destructive" });
      return;
    }

    if (!/^https?:\/\//i.test(targetUrl)) {
      toast({ title: "Target URL must start with http:// or https://", variant: "destructive" });
      return;
    }

    const isEditingPlacement = Boolean(editingSponsoredPlacementSlug);
    const placementGroups = {
      article_both: ["article_sidebar", "article_mobile"],
      homepage_both: ["homepage_sidebar", "homepage_mobile"],
    };
    const placementsToCreate = isEditingPlacement ? [placementChoice] : (placementGroups[placementChoice] || [placementChoice]);

    const rotationWeight = packageTier.includes("Partner") ? 4 : packageTier.includes("Featured") ? 2 : 1;
    const priority = packageTier.includes("Partner") ? 30 : packageTier.includes("Featured") ? 20 : 10;
    const slugBase = sponsorName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "sponsored-advert";

    const timestamp = Date.now();
    const startsAt = new Date();
    const endsAt = new Date(startsAt.getTime() + (30 * 24 * 60 * 60 * 1000));
    const sourceLeadId = String(sponsoredPlacementForm.source_lead_id || "").trim();
    const campaignId = String(sponsoredPlacementForm.campaign_id || "").trim() || `${slugBase}-${timestamp}`;
    const payloads = placementsToCreate.map((placement, index) => ({
      slug: isEditingPlacement ? editingSponsoredPlacementSlug : `${slugBase}-${placement}-${timestamp}`,
      placement,
      campaign_id: campaignId,
      source_lead_id: sourceLeadId,
      notify_client_on_publish: Boolean(sourceLeadId) && index === placementsToCreate.length - 1,
      package_tier: packageTier,
      rotation_weight: rotationWeight,
      priority,
      sponsor_name: sponsorName,
      title: String(sponsoredPlacementForm.title || "").trim(),
      description: String(sponsoredPlacementForm.description || "").trim(),
      target_url: targetUrl,
      image_url: String(sponsoredPlacementForm.image_url || "").trim(),
      cta_text: String(sponsoredPlacementForm.cta_text || "Learn more").trim(),
      starts_at: startsAt.toISOString(),
      ends_at: endsAt.toISOString(),
      active: Boolean(sponsoredPlacementForm.active)
    }));

    try {
      for (const payload of payloads) {
        const res = await fetch(`${getApiUrl()}/api/admin/sponsored-placements/upsert`, {
          method: "POST",
          headers: {
            ...getAuthHeaders(),
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      }

      toast({ title: isEditingPlacement ? "Sponsored placement updated" : (payloads.length > 1 ? "Desktop and mobile sponsored placements created" : "Sponsored placement created") });
      setEditingSponsoredPlacementSlug("");
      setSponsoredPlacementForm({
        placement: "article_both",
        package_tier: "Local Starter",
        sponsor_name: "",
        title: "",
        description: "",
        target_url: "",
        image_url: "",
        cta_text: "Learn more",
        active: true,
        source_lead_id: "",
        campaign_id: ""
      });
      fetchSponsoredPlacements();
    } catch (error) {
      console.error("Error saving sponsored placement:", error);
      toast({ title: "Failed to create sponsored placement", variant: "destructive" });
    }
  }, [editingSponsoredPlacementSlug, fetchSponsoredPlacements, getAuthHeaders, sponsoredPlacementForm]);


  const editSponsoredPlacement = useCallback((placement) => {
    if (!placement?.slug) return;

    setEditingSponsoredPlacementSlug(placement.slug);
    setSponsoredPlacementForm({
      placement: placement.placement || "article_sidebar",
      package_tier: placement.package_tier || "Local Starter",
      sponsor_name: placement.sponsor_name || "",
      title: placement.title || "",
      description: placement.description || "",
      target_url: placement.target_url || "",
      image_url: placement.image_url || "",
      cta_text: placement.cta_text || "Learn more",
      active: Boolean(placement.active),
      source_lead_id: placement.source_lead_id || "",
      campaign_id: placement.campaign_id || ""
    });

    toast({ title: "Sponsored placement loaded for editing" });
    setTimeout(() => {
      const form = document.getElementById("create-sponsored-placement");
      if (form) form.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  }, []);

  const cancelSponsoredPlacementEdit = useCallback(() => {
    setEditingSponsoredPlacementSlug("");
    setSponsoredPlacementForm({
      placement: "article_both",
      package_tier: "Local Starter",
      sponsor_name: "",
      title: "",
      description: "",
      target_url: "",
      image_url: "",
      cta_text: "Learn more",
      active: true,
      source_lead_id: "",
      campaign_id: ""
    });
  }, []);

  const deleteSponsoredPlacement = useCallback(async (slug) => {
    if (!slug) return;

    try {
      const res = await fetch(`${getApiUrl()}/api/admin/sponsored-placements/${encodeURIComponent(slug)}`, {
        method: "DELETE",
        headers: getAuthHeaders()
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      toast({ title: "Sponsored placement deleted" });
      setSponsoredPlacements(prev => prev.filter(item => item.slug !== slug));
    } catch (error) {
      console.error("Error deleting sponsored placement:", error);
      toast({ title: "Failed to delete sponsored placement", variant: "destructive" });
    }
  }, [getAuthHeaders]);

  const buildAdvertiserLeadMailto = useCallback((lead) => {
    const business = String(lead?.business || lead?.name || "your business").trim();
    const tier = String(lead?.tier || lead?.package_tier || "selected package").trim();
    const price = String(lead?.package_price || "").trim();
    const area = String(lead?.target_area || "your chosen area").trim();
    const subject = `Cheshire Today advertising enquiry — ${business}`;
    const body = `Hi ${lead?.name || "there"},\n\nThanks for your advertising enquiry with Cheshire Today.\n\nPackage selected: ${tier}${price ? ` — ${price}` : ""}\nTarget area: ${area}\n\nTo prepare your advert, please send over:\n- Your preferred advert headline\n- Short advert message\n- Website, booking page or Facebook page link\n- Logo or image you would like us to use\n- Any offer, launch, event or service you want to promote\n\nOnce we have the details, we will review the advert for suitability before it goes live. Paid adverts are clearly labelled and can run in the agreed sponsored slots for the 30-day campaign period.\n\nKind regards,\nCheshire Today`;
    return `mailto:${lead?.email || ""}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }, []);

  const prepareSponsoredPlacementFromLead = useCallback((lead) => {
    const business = String(lead?.business || lead?.name || "").trim();
    const website = String(lead?.website || "").trim();
    const tier = String(lead?.tier || lead?.package_tier || "Local Starter").trim();
    const message = String(lead?.message || "").trim();
    const safeWebsite = website && /^https?:\/\//i.test(website) ? website : website ? `https://${website}` : "";
    const isPartnerLead = /partner/i.test(tier);

    setSponsoredPlacementForm({
      placement: isPartnerLead ? "homepage_both" : "article_both",
      package_tier: tier || "Local Starter",
      sponsor_name: business,
      title: business ? `${business} — sponsored local business` : "",
      description: message,
      target_url: safeWebsite,
      image_url: "",
      cta_text: "Learn more",
      active: true,
      source_lead_id: lead?.id || "",
      campaign_id: ""
    });

    toast({ title: "Sponsored placement form filled from lead" });

    setTimeout(() => {
      const form = document.getElementById("create-sponsored-placement");
      if (form) form.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  }, []);

  const updateAdvertiserLeadStatus = useCallback(async (leadId, status) => {
    try {
      const res = await fetch(`${getApiUrl()}/api/admin/advertiser-leads/${leadId}/status`, {
        method: "POST",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status })
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      if (data?.lead) {
        setAdvertiserLeads(prev => prev.map(lead => lead.id === leadId ? data.lead : lead));
      }

      toast({ title: `Lead marked as ${status}` });
    } catch (error) {
      console.error("Error updating advertiser lead:", error);
      toast({ title: "Failed to update advertising lead", variant: "destructive" });
    }
  }, [getAuthHeaders]);

  const deleteAdvertiserLead = useCallback(async (leadId) => {
    if (!leadId) return;

    try {
      const res = await fetch(`${getApiUrl()}/api/admin/advertiser-leads/${leadId}`, {
        method: "DELETE",
        headers: getAuthHeaders()
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      toast({ title: "Advertising lead deleted" });
      setAdvertiserLeads(prev => prev.filter(lead => lead.id !== leadId));
    } catch (error) {
      console.error("Error deleting advertiser lead:", error);
      toast({ title: "Failed to delete advertising lead", variant: "destructive" });
    }
  }, [getAuthHeaders]);

  // Fetch email history
  const fetchEmailHistory = useCallback(async () => {
    try {
      const res = await fetch(`${getApiUrl()}/api/digest-log?limit=50`, {
        headers: getAuthHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        setEmailHistory(data.logs || []);
      }
    } catch (error) {
      console.error('Failed to fetch email history:', error);
    }
  }, [getAuthHeaders]);

  // Fetch email analytics
  const fetchEmailAnalytics = useCallback(async () => {
    setEmailAnalyticsLoading(true);
    try {
      const res = await fetch(`${getApiUrl()}/api/admin/email-analytics?days=30`, {
        headers: getAuthHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        setEmailAnalytics(data);
      }
    } catch (error) {
      console.error('Failed to fetch email analytics:', error);
    } finally {
      setEmailAnalyticsLoading(false);
    }
  }, [getAuthHeaders]);

  // Check for existing token on mount
  useEffect(() => {
    checkExistingToken();
  }, []);

  const checkExistingToken = async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    console.log('[Admin] Checking existing token:', token ? 'Found (length: ' + token.length + ')' : 'None');
    
    if (token) {
      try {
        const apiUrl = getApiUrl();
        console.log('[Admin] Verifying token at:', apiUrl);
        
        const response = await fetch(`${apiUrl}/api/admin/verify`, {
          headers: { 'Authorization': `Bearer ${token}` },
          signal: AbortSignal.timeout(10000) // Increased timeout
        });
        
        console.log('[Admin] Token verify status:', response.status);
        
        if (response.ok) {
          console.log('[Admin] Token valid, setting authenticated and fetching data');
          setIsAuthenticated(true);
          // Immediately fetch data with the valid token
          await fetchAllData(token);
        } else {
          console.log('[Admin] Token invalid (status:', response.status, '), clearing');
          localStorage.removeItem(TOKEN_KEY);
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.log('[Admin] Token check error:', error.name, error.message);
        // On network error, try to use cached token anyway
        if (error.name === 'TimeoutError' || error.name === 'AbortError') {
          console.log('[Admin] Timeout - attempting to use cached token');
          setIsAuthenticated(true);
          await fetchAllData(token);
        } else {
          localStorage.removeItem(TOKEN_KEY);
          setIsAuthenticated(false);
        }
      }
    }
    setAuthChecking(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Prevent double submission
    if (loginLoading) {
      console.log('[Admin] Login already in progress, skipping');
      return;
    }
    
    // Get values from multiple sources for maximum reliability
    const form = e.target;
    const usernameInput = form.querySelector('input[name="username"]');
    const passwordInput = form.querySelector('input[name="password"]');
    
    // Try multiple methods to get the values
    const loginUsername = (
      usernameInput?.value || 
      username || 
      ''
    ).toString().trim();
    
    const loginPassword = (
      passwordInput?.value || 
      password || 
      ''
    ).toString();
    
    console.log('[Admin] Login attempt - username:', loginUsername, 'has password:', loginPassword.length > 0);
    
    if (!loginUsername || !loginPassword) {
      toast({
        title: "❌ Missing Credentials",
        description: "Please enter both username and password",
        variant: "destructive"
      });
      return;
    }
    
    setLoginLoading(true);
    
    // Retry logic for network issues
    const maxRetries = 3;
    let lastError = null;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const apiUrl = getApiUrl();
        console.log(`[Admin] Login attempt ${attempt}/${maxRetries} to:`, apiUrl);
        
        const response = await fetch(`${apiUrl}/api/admin/login`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({ 
            username: loginUsername, 
            password: loginPassword 
          }),
          signal: AbortSignal.timeout(20000) // 20 second timeout
        });
        
        console.log('[Admin] Login response status:', response.status);

        if (response.status === 401 || response.status === 403) {
          // read body once for message
          const raw = await response.text();
          let data = {};
          try { data = raw ? JSON.parse(raw) : {}; } catch { data = { message: raw }; }

          toast({
            title: "❌ Login Failed",
            description: data.detail || data.message || "Invalid username or password",
            variant: "destructive"
          });

          setLoginLoading(false);
          return; // IMPORTANT: stop here, no retries, no catch
        }

        if (!response.ok && response.status >= 500) {
          throw new Error(`Server error: ${response.status}`);
        }

        const raw = await response.text();
        let data = {};
        try {
          data = raw ? JSON.parse(raw) : {};
        } catch (err) {
          data = { success: false, message: raw };
        }
        console.log('[Admin] Login response:', data.success ? 'SUCCESS' : 'FAILED', data.token ? '(has token)' : '(no token)');
        
        if (response.ok && data.success && data.token) {
          // Store token first
          localStorage.setItem(TOKEN_KEY, data.token);
          console.log('[Admin] Token stored, length:', data.token.length);
          
          // Clear form
          setUsername('');
          setPassword('');
          if (usernameInput) usernameInput.value = '';
          if (passwordInput) passwordInput.value = '';
          
          // Set authenticated state
          setIsAuthenticated(true);
          
          toast({
            title: "✅ Login Successful",
            description: "Loading dashboard data..."
          });
          
          // CRITICAL: Wait for data fetch to complete
          console.log('[Admin] Starting data fetch...');
          await fetchAllData(data.token);
          console.log('[Admin] Data fetch complete');
          
          toast({
            title: "✅ Dashboard Ready",
            description: "Welcome to the admin dashboard"
          });
          
          setLoginLoading(false);
          return; // Success - exit
        } else {
          // Invalid credentials - don't retry
          console.log('[Admin] Login failed:', data.detail || data.message);
          toast({
            title: "❌ Login Failed",
            description: data.detail || data.message || "Invalid username or password",
            variant: "destructive"
          });
          setLoginLoading(false);
          return;
        }
      } catch (error) {
        lastError = error;
        console.error(`[Admin] Login attempt ${attempt} error:`, error.name, error.message);
        
        if (attempt < maxRetries) {
          // Wait before retry
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
        }
      }
    }
    
    // All retries failed
    toast({
      title: "Connection Error",
      description: lastError?.name === 'TimeoutError' 
        ? "Request timed out. Please check your connection." 
        : "Failed to connect to server after multiple attempts.",
      variant: "destructive"
    });
    setLoginLoading(false);
  };

  const handleLogout = async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    try {
      await fetch(`${getApiUrl()}/api/admin/logout`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch (error) {
      // Ignore logout errors
    }
    localStorage.removeItem(TOKEN_KEY);
    setIsAuthenticated(false);
    setStats(null);
    setSubscribers([]);
    setArticles([]);
    toast({
      title: "Logged Out",
      description: "You have been logged out successfully"
    });
  };

  // Remove the useEffect that re-fetches on isAuthenticated change
  // Login and checkExistingToken already handle data fetching
  // This was causing race conditions and duplicate fetches

  const fetchAdminArticlesPage = async ({ page = 0, search = '', append = false, token = null } = {}) => {
    const authToken = (typeof token === "string" && token) ? token : localStorage.getItem(TOKEN_KEY);
    if (!authToken) return;

    const authHeaders = { 'Authorization': `Bearer ${authToken}` };
    const skip = page * 50;
    const params = new URLSearchParams({ skip: String(skip), limit: '50' });
    const trimmedSearch = String(search || '').trim();
    if (append && currentAdminArticleSearchRef.current !== trimmedSearch) return;
    const requestId = ++adminArticleRequestRef.current;

    if (trimmedSearch) {
      params.set('search', trimmedSearch);
    }

    const response = await fetch(`${getApiUrl()}/api/admin/articles?${params.toString()}`, { headers: authHeaders });
    if (requestId !== adminArticleRequestRef.current) return;
    if (!response.ok) {
      throw new Error(`Failed to fetch admin articles (${response.status})`);
    }

    const data = await response.json();
    if (requestId !== adminArticleRequestRef.current) return;
    const newArticles = data.articles || [];
    const total = Number(data.total || 0);

    setArticles(prev => (append ? [...prev, ...newArticles] : newArticles));
    if (!append && page === 0) currentAdminArticleSearchRef.current = trimmedSearch;
    setArticlesPage(page);
    setHasMoreArticles(skip + newArticles.length < total);
  };

  useEffect(() => {
    if (!isAuthenticated || activeTab !== 'articles') return;

    const trimmedSearch = String(articleSearch || '').trim();
    if (currentAdminArticleSearchRef.current === trimmedSearch) return;

    const timer = setTimeout(() => {
      fetchAdminArticlesPage({ page: 0, search: trimmedSearch }).catch((error) => {
        console.error('Error searching admin articles:', error);
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [articleSearch, isAuthenticated, activeTab, articles.length, articlesPage]);

  const fetchAllData = async (token = null) => {
    const authToken = (typeof token === "string" && token) ? token : localStorage.getItem(TOKEN_KEY);
    if (!authToken) {
      console.log('[Admin] No token available for fetchAllData');
      return;
    }
    
    console.log('[Admin] fetchAllData starting with token length:', authToken.length);
    const articleRequestId = ++adminArticleRequestRef.current;
    const articleQuery = adminArticleQueryRef.current;
    const articleParams = new URLSearchParams({ limit: '50' });
    if (articleQuery) articleParams.set('search', articleQuery);
    setLoading(true);
    const authHeaders = { 'Authorization': `Bearer ${authToken}` };
    const apiUrl = getApiUrl();
    
    try {
      console.log('[Admin] Fetching stats, subscribers, articles from:', apiUrl);
      
      const [statsRes, subscribersRes, articlesRes] = await Promise.all([
        fetch(`${apiUrl}/api/admin/stats`, { 
          headers: authHeaders,
          signal: AbortSignal.timeout(15000)
        }),
        fetch(`${apiUrl}/api/admin/subscribers`, { 
          headers: authHeaders,
          signal: AbortSignal.timeout(15000)
        }),
        fetch(`${apiUrl}/api/admin/articles?${articleParams.toString()}`, {
          headers: authHeaders,
          signal: AbortSignal.timeout(15000)
        })
      ]);

      console.log('[Admin] Response status - stats:', statsRes.status, 'subscribers:', subscribersRes.status, 'articles:', articlesRes.status);

      if (statsRes.status === 401 || subscribersRes.status === 401 || articlesRes.status === 401) {
        console.log('[Admin] 401 Unauthorized - clearing token');
        localStorage.removeItem(TOKEN_KEY);
        setIsAuthenticated(false);
        toast({
          title: "Session Expired",
          description: "Please log in again",
          variant: "destructive"
        });
        return;
      }

      const statsData = await statsRes.json();
      const subscribersData = await subscribersRes.json();
      const articlesData = await articlesRes.json();

      console.log('[Admin] Data received - stats:', Object.keys(statsData).length, 'fields, subscribers:', (subscribersData.subscribers || []).length, ', articles:', (articlesData.articles || []).length);

      setStats(statsData);
      setSubscribers(subscribersData.subscribers || []);
      if (articleRequestId === adminArticleRequestRef.current) {
        currentAdminArticleSearchRef.current = articleQuery;
        setArticles(articlesData.articles || []);
        setArticlesPage(0);
        setHasMoreArticles(((articlesData.total || 0) > ((articlesData.articles || []).length)));
      }
      
      // Fetch jobs
      try {
        const jobsRes = await fetch(`${apiUrl}/api/admin/jobs`, { headers: authHeaders });
        const jobsData = await jobsRes.json();
        setJobs(jobsData.jobs || []);
        
        const optionsRes = await fetch(`${apiUrl}/api/jobs/meta/options`);
        const optionsData = await optionsRes.json();
        setJobOptions(optionsData);
      } catch (e) {
        console.log('[Admin] Jobs fetch error:', e);
      }
      
      console.log('[Admin] State updated successfully');
    } catch (error) {
      console.error('[Admin] Error fetching admin data:', error.name, error.message);
      toast({
        title: "Error Loading Data",
        description: error.name === 'TimeoutError' ? "Request timed out. Try refreshing." : "Failed to load dashboard data. Try refreshing.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalyticsSummary = useCallback(async (period) => {
    const requestId = analyticsRequestRef.current + 1;
    analyticsRequestRef.current = requestId;
    setAnalyticsLoading(true);
    setAnalyticsError(false);

    try {
      const response = await fetch(
        `${getApiUrl()}/api/admin/analytics/summary?period=${encodeURIComponent(period)}`,
        { headers: getAuthHeaders() }
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (requestId !== analyticsRequestRef.current) return;
      setAnalyticsSummary(data);
    } catch (error) {
      if (requestId !== analyticsRequestRef.current) return;
      console.error('Error fetching Admin analytics summary:', error);
      setAnalyticsSummary(null);
      setAnalyticsError(true);
    } finally {
      if (requestId === analyticsRequestRef.current) setAnalyticsLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    if (!isAuthenticated || activeTab !== 'analytics') return undefined;
    fetchAnalyticsSummary(analyticsPeriod);
    return () => {
      analyticsRequestRef.current += 1;
    };
  }, [activeTab, analyticsPeriod, fetchAnalyticsSummary, isAuthenticated]);

  const openArchiveWorkspace = (focusManualReview = false) => {
    const handoffId = ++manualReviewHandoffRef.current;
    setActiveTab(focusManualReview ? 'manual-review' : 'archive');
    // Keep the existing Archive entry's request sequence and loading behaviour.
    const archiveRequest = fetchArchivedArticles();
    const reviewRequest = fetchManualReviewArticles();
    const statsRequest = fetchArticleStats();

    if (focusManualReview) {
      Promise.allSettled([archiveRequest, reviewRequest, statsRequest]).then(() => {
        requestAnimationFrame(() => {
          const section = manualReviewSectionRef.current;
          if (!section || handoffId !== manualReviewHandoffRef.current) return;
          section.focus({ preventScroll: true });
          section.scrollIntoView({ block: 'start' });
        });
      });
    }
  };

  // Archive management functions
  const fetchArchivedArticles = async (searchValue = archivedArticleSearch) => {
    const authHeaders = getAuthHeaders();
    const trimmedSearch = String(searchValue || '').trim();
    const params = new URLSearchParams({
      limit: '20',
      skip: '0'
    });

    if (trimmedSearch) {
      params.set('search', trimmedSearch);
    }

    setArchivedArticlesLoading(true);

    try {
      const response = await fetch(
        `${getApiUrl()}/api/admin/articles/archived?${params.toString()}`,
        { headers: authHeaders }
      );

      const data = await response.json();

      if (response.ok) {
        setArchivedArticles(data.articles || []);
        setArchivedArticleTotal(Number(data.total || 0));
      } else {
        throw new Error(data.detail || 'Failed to load archived articles');
      }
    } catch (error) {
      console.error('Error fetching archived articles:', error);
      setArchivedArticles([]);
      setArchivedArticleTotal(0);
      toast({
        title: "❌ Archive Load Failed",
        description: error.message || "Could not load archived articles",
        variant: "destructive"
      });
    } finally {
      setArchivedArticlesLoading(false);
    }
  };

  const fetchManualReviewArticles = async ({
    append = false,
    offset = 0,
    queueAfterCurrent = false,
  } = {}) => {
    if (manualReviewRequestInFlightRef.current) {
      if (!append && queueAfterCurrent) {
        manualReviewRefreshPendingRef.current = true;
      }
      return false;
    }

    manualReviewRequestInFlightRef.current = true;
    if (append) {
      setManualReviewLoadMoreLoading(true);
      setManualReviewLoadMoreError('');
    } else {
      setManualReviewInitialLoading(true);
      setManualReviewInitialError('');
      setManualReviewLoadMoreError('');
    }

    const authHeaders = getAuthHeaders();
    try {
      const params = new URLSearchParams({
        limit: String(MANUAL_REVIEW_PAGE_SIZE),
        skip: String(offset),
      });
      const response = await fetch(
        `${getApiUrl()}/api/admin/articles/manual-review?${params.toString()}`,
        { headers: authHeaders }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Could not load Manual Review articles');

      const incomingArticles = Array.isArray(data.articles) ? data.articles : [];
      const responseSkip = Number.isFinite(Number(data.skip)) ? Number(data.skip) : offset;

      setManualReviewArticles(previousArticles => append
        ? appendUniqueManualReviewArticles(previousArticles, incomingArticles)
        : appendUniqueManualReviewArticles([], incomingArticles));
      if (!append) setSelectedManualReviewArticles(new Set());
      setManualReviewTotal(Number(data.total || 0));
      setManualReviewNextOffset(responseSkip + incomingArticles.length);
      setManualReviewInitialError('');
      setManualReviewLoadMoreError('');
      return true;
    } catch (error) {
      console.error('Error fetching manual review articles:', error);
      const message = error.message || 'Could not load Manual Review articles';
      if (append) {
        setManualReviewLoadMoreError(message);
      } else {
        setManualReviewInitialError(message);
        toast({
          title: "❌ Manual Review Load Failed",
          description: message,
          variant: "destructive"
        });
      }
      return false;
    } finally {
      manualReviewRequestInFlightRef.current = false;
      setManualReviewInitialLoading(false);
      setManualReviewLoadMoreLoading(false);

      if (manualReviewRefreshPendingRef.current) {
        manualReviewRefreshPendingRef.current = false;
        void fetchManualReviewArticles();
      }
    }
  };

  const handleLoadMoreManualReview = () => fetchManualReviewArticles({
    append: true,
    offset: manualReviewNextOffset,
  });

  const fetchArticleStats = async () => {
    const authHeaders = getAuthHeaders();
    try {
      const response = await fetch(`${getApiUrl()}/api/admin/articles/stats`, { headers: authHeaders });
      if (response.ok) {
        const data = await response.json();
        setArticleStats(data);
      }
    } catch (error) {
      console.error('Error fetching article stats:', error);
    }
  };

  const handleArchiveArticle = async (articleId) => {
    setActionLoading(`archive-${articleId}`);
    try {
      const response = await fetch(`${getApiUrl()}/api/admin/articles/${articleId}/archive`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (data.success) {
        toast({ title: "✅ Archived", description: "Article moved to archive" });
        fetchAllData();
        fetchArchivedArticles();
        fetchManualReviewArticles({ queueAfterCurrent: true });
      } else {
        toast({ title: "❌ Error", description: data.detail || "Failed to archive", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "❌ Error", description: error.message, variant: "destructive" });
    } finally {
      setActionLoading(null);
    }
  };

  const handleArchiveSelectedArticles = async () => {
    let requestStarted = false;

    try {
      const result = await archiveSelectedArticles({
        selectedIds: selectedArticles,
        apiUrl: getApiUrl(),
        authHeaders: getAuthHeaders(),
        confirmAction: showConfirmation,
        fetchImpl: fetch,
        onConfirmed: () => {
          requestStarted = true;
          setActionLoading('archive-selected');
        },
      });

      if (result.status === 'cancelled') {
        return;
      }

      if (result.archivedIds?.length > 0) {
        setSelectedArticles(previous => removeArchivedSelection(
          previous,
          result.archivedIds
        ));
        await Promise.all([
          fetchAllData(),
          fetchArchivedArticles(),
          fetchArticleStats(),
        ]);
      }

      toast({
        title: result.status === 'success'
          ? '✅ Articles Archived'
          : result.status === 'partial'
            ? '⚠️ Archive Partly Completed'
            : '❌ Archive Failed',
        description: result.message,
        variant: result.status === 'success' ? undefined : 'destructive',
      });
    } finally {
      if (requestStarted) {
        setActionLoading(null);
      }
    }
  };

  const handleMoveToManualReview = async (articleId) => {
    setActionLoading(`manual-review-${articleId}`);
    try {
      const response = await fetch(
        `${getApiUrl()}/api/admin/articles/${articleId}/move-to-manual-review`,
        {
          method: 'POST',
          headers: getAuthHeaders()
        }
      );
      const data = await response.json();

      if (response.ok && data.success) {
        toast({
          title: "✅ Sent to Manual Review",
          description: "Article hidden from the public site and added to Manual Review"
        });
        fetchAllData();
        fetchManualReviewArticles({ queueAfterCurrent: true });
        fetchArticleStats();
      } else {
        toast({
          title: "❌ Error",
          description: data.detail || "Failed to move article to Manual Review",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "❌ Error",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleAIReviewArticle = async (articleId) => {
    setActionLoading(`ai-review-${articleId}`);
    try {
      const response = await fetch(`${getApiUrl()}/api/admin/articles/${articleId}/ai-review`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
      const data = await response.json();

      if (response.ok && data.success) {
        if (!data.review || typeof data.review !== 'object' || Array.isArray(data.review)) {
          throw new Error('Saved review details unavailable. Refresh the dashboard to verify the result.');
        }
        const risk = data.review?.risk_level || 'unknown';
        const action = data.review?.recommended_action || 'reviewed';
        // Merge the saved result without replacing searched/appended pages or Archive state.
        const updateReview = (items) => items.map(article => (
          String(article._id || article.id) === String(articleId) ? {
            ...article,
            ai_review_status: 'reviewed',
            ai_review_result: data.review,
            ai_review_risk_level: data.review.risk_level,
            ai_review_recommended_action: data.review.recommended_action,
            ai_review_safe_to_keep_live: data.review.safe_to_keep_live,
            geography_assessment: data.review.geography_assessment,
          } : article
        ));
        setArticles(updateReview);
        setArchivedArticles(updateReview);
        toast({
          title: "✅ ChatGPT review complete",
          description: `Risk: ${risk} · Action: ${action}`
        });
      } else {
        toast({
          title: "❌ ChatGPT review failed",
          description: data.detail || "Failed to review article",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "❌ ChatGPT review failed",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleOpenAIRewriteDraft = async (article) => {
    const articleId = article?._id || article?.id;
    if (!articleId) {
      toast({
        title: "❌ OpenAI rewrite failed",
        description: "Article ID missing",
        variant: "destructive"
      });
      return;
    }

    setOpenAIRewriteDiagnostics(null);
    const draftContext = geographyContextRef.current.version;
    const draftRequest = ++geographyRequestRef.current;
    setActionLoading(`openai-rewrite-${articleId}`);
    try {
      const response = await fetch(`${getApiUrl()}/api/admin/articles/${articleId}/openai-rewrite-draft`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
      const data = await response.json();

      if (draftRequest !== geographyRequestRef.current || draftContext !== geographyContextRef.current.version) return;
      if (response.ok && data.success && data.draft) {
        const draft = data.draft;
        setOpenAIRewriteDiagnostics(data);
        setEditorGeography({ basis: geographyReviewBasis({ ...article, ...draft }), assessment: draft.geography_assessment });
        setPrimaryLocationEditor(primaryLocationEditorState(article));
        setArticleForm({
          title: draft.title || article.title || '',
          summary: draft.summary || article.summary || '',
          content: draft.content || article.content || '',
          category: draft.category || article.category || 'Local News',
          image: article.image || '',
          image_dimensions: getArticleImageDimensions(article),
          author: article.author || 'Cheshire Today',
          source: article.source === 'Manual Entry' ? '' : (article.source || ''),
          source_url: article.source_url || article.sourceUrl || '',
          tags: Array.isArray(article.tags) ? article.tags.join(', ') : '',
          featured: article.featured || false,
          scope: article.scope || 'cheshire'
        });
        setEditingArticle(article);
        setArticleEditorOrigin('openai_draft');
        setShowAddArticle(true);
        toast({
          title: "✅ OpenAI draft ready",
          description: draft.editor_notes || "Review the draft, edit if needed, then press Update Article."
        });
      } else {
        toast({
          title: "❌ OpenAI rewrite failed",
          description: data.detail || "Failed to create rewrite draft",
          variant: "destructive"
        });
      }
    } catch (error) {
      if (draftRequest === geographyRequestRef.current && draftContext === geographyContextRef.current.version) {
        toast({ title: "❌ OpenAI rewrite failed", description: error.message, variant: "destructive" });
      }
    } finally {
      if (draftRequest === geographyRequestRef.current) {
        setActionLoading(current => current === `openai-rewrite-${articleId}` ? null : current);
      }
    }
  };

  const handleCopyOpenAIRewriteDiagnostics = async () => {
    if (!openAIRewriteDiagnostics) {
      return;
    }

    try {
      await navigator.clipboard.writeText(
        JSON.stringify(openAIRewriteDiagnostics, null, 2)
      );
      toast({
        title: "✅ Diagnostics copied",
        description: "The OpenAI rewrite response JSON was copied."
      });
    } catch (error) {
      toast({
        title: "❌ Copy failed",
        description: error.message || "Could not copy the diagnostics JSON.",
        variant: "destructive"
      });
    }
  };


  const handleUnarchiveArticle = async (articleId) => {
    setActionLoading(`unarchive-${articleId}`);
    try {
      const response = await fetch(`${getApiUrl()}/api/admin/articles/${articleId}/unarchive`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (data.success) {
        toast({ title: "✅ Restored", description: "Article restored from archive" });
        fetchAllData();
        fetchArchivedArticles();
      } else {
        toast({ title: "❌ Error", description: data.detail || "Failed to restore", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "❌ Error", description: error.message, variant: "destructive" });
    } finally {
      setActionLoading(null);
    }
  };

  const handleBulkArchive = async (daysOld) => {
    let requestStarted = false;
    try {
      const result = await runBulkArchive({
        daysOld,
        apiUrl: getApiUrl(),
        authHeaders: getAuthHeaders(),
        confirmAction: window.confirm,
        fetchImpl: fetch,
        onConfirmed: () => {
          requestStarted = true;
          setActionLoading('bulk-archive');
        },
      });

      if (result.status === 'cancelled') {
        return;
      }

      if (result.status === 'success') {
        toast({
          title: "✅ Bulk Archive Complete",
          description: result.message,
        });
        fetchAllData();
        fetchArchivedArticles();
        fetchArticleStats();
      } else {
        toast({
          title: "❌ Bulk Archive Failed",
          description: result.message,
          variant: "destructive",
        });
      }
    } finally {
      if (requestStarted) {
        setActionLoading(null);
      }
    }
  };

  const loadMoreArticles = async () => {
    const newPage = articlesPage + 1;
    try {
      await fetchAdminArticlesPage({ page: newPage, search: articleSearch, append: true });
    } catch (error) {
      console.error('Error loading more articles:', error);
    }
  };

  // Manual Article Creation/Edit functions
  const resetArticleForm = () => {
    geographyRequestRef.current += 1;
    setEditorGeography(null);
    setPrimaryLocationEditor(primaryLocationEditorState(null));
    setArticleForm({
      title: '',
      summary: '',
      content: '',
      category: 'Local News',
      image: '',
      image_dimensions: null,
      author: 'Cheshire Today',
      source: '',
      source_url: '',
      tags: '',
      featured: false,
      scope: 'cheshire'
    });
    setEditingArticle(null);
    setArticleEditorOrigin(null);
    setOpenAIRewriteDiagnostics(null);
  };

  const handleAddArticle = () => {
    resetArticleForm();
    setArticleEditorOrigin('add');
    setShowAddArticle(true);
  };

  const handleEditArticle = (article, origin = 'articles') => {
    geographyRequestRef.current += 1;
    setEditorGeography({ basis: geographyReviewBasis(article), assessment: article.geography_assessment });
    setOpenAIRewriteDiagnostics(null);
    setPrimaryLocationEditor(primaryLocationEditorState(article));
    setArticleForm({
      title: article.title || '',
      summary: article.summary || '',
      content: article.content || '',
      category: article.category,
      image: article.image || '',
      image_dimensions: getArticleImageDimensions(article),
      author: article.author || 'Cheshire Today',
      source: article.source === 'Manual Entry' ? '' : (article.source || ''),
      source_url: article.source_url || article.sourceUrl || '',
      tags: Array.isArray(article.tags) ? article.tags.join(', ') : '',
      featured: article.featured || false,
      scope: article.scope || 'cheshire'
    });
    setEditingArticle(article);
    setArticleEditorOrigin(origin);
    setShowAddArticle(true);
  };

  const handleSubmitArticle = async (e) => {
    e.preventDefault();
    if (articleSubmitting) return;
    if (['edit', 'confirm'].includes(primaryLocationEditor.action) && !primaryLocationConfirmed) {
      toast({ title: 'Confirm primary location', description: 'Review the complete final article and original source, then confirm the location, keep the stored value or explicitly clear it.', variant: 'destructive' });
      return;
    }
    setArticleSubmitting(true);

    if (articleEditorOrigin === 'manual_review') {
      const confirmed = await showConfirmation({
        title: 'Confirm Manual Review update',
        description: 'Updating this Manual Review article may restore it to the live site if all existing publication safeguards pass. If any safeguard still fails, it will remain in Manual Review.',
        confirmText: 'Confirm update',
        cancelText: 'Cancel',
        variant: 'warning'
      });

      if (!confirmed) {
        setArticleSubmitting(false);
        return;
      }
    }

    try {
      const url = editingArticle 
        ? `${getApiUrl()}/api/admin/articles/${editingArticle.id}`
        : `${getApiUrl()}/api/admin/articles`;
      
      const method = editingArticle ? 'PUT' : 'POST';
      
      const payload = {
        ...articleForm,
        tags: articleForm.tags.split(',').map(t => t.trim()).filter(t => t)
      };
      if (editingArticle) payload.expected_revision = editingArticle.admin_edit_revision;
      if (primaryLocationEditor.action === 'clear') payload.primary_location = null;
      if (primaryLocationConfirmed) payload.primary_location = {
        kind: primaryLocationEditor.kind, label: primaryLocationEditor.label, confirm: true,
      };
      const dimensions = getArticleImageDimensions(articleForm);
      if (dimensions) payload.image_dimensions = dimensions;
      else delete payload.image_dimensions;

      const response = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          ...getAuthHeaders() 
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: editingArticle ? "✅ Article Updated" : "✅ Article Created",
          description: editingArticle ? "Your changes have been saved" : "New article published successfully"
        });
        setShowAddArticle(false);
        const savedPayload = { ...payload };
        delete savedPayload.expected_revision;
        const savedArticle = {
          ...(editingArticle || {}),
          ...savedPayload,
          ...(data.article || {}),
          id: data.article?.id || editingArticle?.id,
          mongo_id: data.mongo_id || data.article?.mongo_id || editingArticle?.mongo_id,
          publishedDate: data.article?.publishedDate || editingArticle?.publishedDate || new Date().toISOString(),
          source: payload.source || editingArticle?.source || data.article?.source || "Manual Entry",
          source_url: payload.source_url ?? editingArticle?.source_url ?? editingArticle?.sourceUrl ?? data.article?.source_url ?? "",
          updated_at: new Date().toISOString()
        };
        setArticles(prev => [savedArticle, ...prev.filter(a => a.id !== savedArticle.id)]);
        fetchManualReviewArticles({ queueAfterCurrent: true });
        if (data.restored_from_manual_review) {
          setManualReviewArticles(prev => prev.filter(a => a.id !== savedArticle.id && a.id !== editingArticle?.id));
          fetchArchivedArticles();
          fetchArticleStats();
          toast({
            title: "✅ Article Restored",
            description: "Manual review article was edited and restored to the live site"
          });
        }
        resetArticleForm();
      } else {
        throw new Error(data.detail || 'Failed to save article');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error.message || "Failed to save article",
        variant: "destructive"
      });
    } finally {
      setArticleSubmitting(false);
    }
  };

  // Affiliate Product Management functions
  const fetchAffiliateProducts = async () => {
    const authHeaders = getAuthHeaders();
    try {
      const response = await fetch(`${getApiUrl()}/api/admin/affiliates?active_only=false`, { headers: authHeaders });
      if (response.ok) {
        const data = await response.json();
        setAffiliateProducts(data.products || []);
        setAffiliateCategories(data.categories || []);
      }
    } catch (error) {
      console.error('Error fetching affiliate products:', error);
    }
  };

  const resetAffiliateForm = () => {
    setAffiliateForm({
      name: '',
      price: '',
      url: '',
      image: '',
      category: 'default',
      rating: 4.5,
      active: true
    });
    setEditingAffiliate(null);
  };

  const handleAddAffiliate = () => {
    resetAffiliateForm();
    setShowAddAffiliate(true);
  };

  const handleEditAffiliate = (product) => {
    setAffiliateForm({
      name: product.name || '',
      price: product.price || '',
      url: product.url || '',
      image: product.image || '',
      category: product.category || 'default',
      rating: product.rating || 4.5,
      active: product.active !== false
    });
    setEditingAffiliate(product);
    setShowAddAffiliate(true);
  };

  const handleSubmitAffiliate = async (e) => {
    e.preventDefault();
    setAffiliateSubmitting(true);

    try {
      const url = editingAffiliate 
        ? `${getApiUrl()}/api/admin/affiliates/${editingAffiliate.id}`
        : `${getApiUrl()}/api/admin/affiliates`;
      
      const method = editingAffiliate ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          ...getAuthHeaders() 
        },
        body: JSON.stringify(affiliateForm)
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: editingAffiliate ? "✅ Product Updated" : "✅ Product Created",
          description: editingAffiliate ? "Your changes have been saved" : "New affiliate product added"
        });
        setShowAddAffiliate(false);
        resetAffiliateForm();
        fetchAffiliateProducts();
      } else {
        throw new Error(data.detail || 'Failed to save product');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error.message || "Failed to save affiliate product",
        variant: "destructive"
      });
    } finally {
      setAffiliateSubmitting(false);
    }
  };

  const handleDeleteAffiliate = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this affiliate product?')) return;
    
    setActionLoading(`delete-affiliate-${productId}`);
    try {
      const response = await fetch(`${getApiUrl()}/api/admin/affiliates/${productId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      
      const data = await response.json();
      if (data.success) {
        toast({
          title: "Product Deleted",
          description: "Affiliate product has been removed"
        });
        fetchAffiliateProducts();
      } else {
        throw new Error('Delete failed');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete affiliate product",
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleToggleAffiliateActive = async (product) => {
    setActionLoading(`toggle-affiliate-${product.id}`);
    try {
      const response = await fetch(`${getApiUrl()}/api/admin/affiliates/${product.id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          ...getAuthHeaders() 
        },
        body: JSON.stringify({ active: !product.active })
      });
      
      const data = await response.json();
      if (data.success) {
        toast({
          title: product.active ? "Product Deactivated" : "Product Activated",
          description: `"${product.name}" is now ${product.active ? 'hidden' : 'visible'} on the site`
        });
        fetchAffiliateProducts();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update product status",
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleGenerateArticles = async () => {
    setActionLoading('generate');
    try {
      const response = await fetch(`${getApiUrl()}/api/generate-articles`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ count: 5, include_uk_news: true })
      });
      const data = await response.json();
      
      if (data.success) {
        toast({
          title: "✅ Articles Generated",
          description: `Created ${data.generated} new articles (${data.cheshire_articles} Cheshire, ${data.uk_articles} UK)`
        });
        fetchAllData();
      } else {
        toast({
          title: "⚠️ Generation Limited",
          description: "No new articles generated - image pool may be exhausted",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate articles",
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleSendDigest = async () => {
    setActionLoading('digest');
    try {
      const response = await fetch(`${getApiUrl()}/api/send-digest`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
      const data = await response.json();
      
      if (data.success) {
        toast({
          title: "📧 Daily Brief Sent",
          description: `Sent to ${data.emails_sent}/${data.subscribers} subscribers with ${data.articles} articles`
        });
      } else {
        toast({
          title: "Warning",
          description: data.message || "Could not send Daily Brief",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send Daily Brief",
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handlePostToTwitter = async () => {
    setActionLoading('twitter');
    try {
      const response = await fetch(`${getApiUrl()}/api/twitter/trigger-scheduled`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
      const data = await response.json();
      
      if (data.success) {
        toast({
          title: "🐦 Posted to Twitter",
          description: `Successfully posted ${data.posted} article(s) to Twitter`
        });
      } else {
        toast({
          title: "Twitter Post Failed",
          description: data.error || data.message || "Could not post to Twitter",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to post to Twitter",
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleCleanupDuplicates = async () => {
    if (!window.confirm('This will remove duplicate articles and articles with very short content. Continue?')) {
      return;
    }
    
    setActionLoading('cleanup');
    try {
      const response = await fetch(`${getApiUrl()}/api/admin/remove-duplicates`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
      const data = await response.json();
      
      if (data.success) {
        toast({
          title: "🧹 Duplicate Cleanup Complete",
          description: `Removed ${data.duplicates_removed} duplicates and ${data.short_articles_removed} very short articles. ${data.remaining_articles} articles remaining.`
        });
        fetchAllData();
      } else {
        toast({
          title: "Warning",
          description: "Cleanup failed",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to cleanup duplicates",
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleFixMismatchedContent = async () => {
    if (!window.confirm('Archive legacy articles with mismatched template content? They will remain available in the archive.')) {
      return;
    }
    
    setActionLoading('fix-content');
    try {
      const response = await fetch(`${getApiUrl()}/api/fix-mismatched-content`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
      const data = await response.json();
      
      if (data.success) {
        toast({
          title: "📦 Legacy Articles Archived",
          description: `Archived ${data.articles_archived} legacy template-mismatch articles.`
        });
        if (data.articles_archived > 0) {
          fetchAllData();
        }
      } else {
        toast({
          title: "Warning",
          description: "Could not archive legacy template-mismatch articles",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Could not archive legacy template-mismatch articles",
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleRemoveProductArticles = async () => {
    if (!window.confirm('Permanently delete product, deal and shopping articles? This action cannot be undone.')) {
      return;
    }
    
    setActionLoading('remove-products');
    try {
      const response = await fetch(`${getApiUrl()}/api/remove-product-articles`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
      const data = await response.json();
      
      if (data.success) {
        toast({
          title: "🗑️ Product Articles Removed",
          description: `Deleted ${data.articles_removed} product/deal articles.`
        });
        if (data.articles_removed > 0) {
          fetchAllData();
        }
      } else {
        toast({
          title: "Warning",
          description: "Product removal failed",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to remove product articles",
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleSyncRSS = async () => {
    if (!window.confirm('This will fetch the latest articles from all RSS feeds and import up to 10 new articles. Continue?')) {
      return;
    }
    
    setActionLoading('sync-rss');
    try {
      const response = await fetch(`${getApiUrl()}/api/sync-rss-now`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
      const data = await response.json();
      
      if (data.success) {
        toast({
          title: "📡 RSS Sync Complete",
          description: `Imported ${data.articles_imported} new articles from ${data.rss_articles_found} RSS items`
        });
        if (data.articles_imported > 0) {
          fetchAllData();
        }
      } else {
        toast({
          title: "Warning",
          description: "RSS sync failed",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to sync RSS feeds",
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  // News Import Handlers
  const handleImportNews = async () => {
    setImportLoading(true);
    setImportResult(null);
    try {
      const response = await fetch(`${getApiUrl()}/api/import-hybrid-news`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem(TOKEN_KEY)}`
        },
        body: JSON.stringify({
          cheshire_articles: 8,
          uk_articles: 12,
          max_sports: 3,
          business_articles: 2,
          health_articles: 2,
          tech_articles: 2,
          entertainment_articles: 2,
          use_perplexity: true
        })
      });
      
      // Check if response is ok before trying to parse JSON
      if (!response.ok) {
        let errorMessage = 'Import failed';
        try {
          const errorData = await response.json();
          errorMessage = errorData.detail || errorMessage;
        } catch {
          errorMessage = `Server error: ${response.status} ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }
      
      const data = await response.json();
      setImportResult(data);
      const completion = formatImportCompletion(data);
      toast({
        title: "Import Complete",
        description: completion.message
      });
      fetchAllData(); // Refresh stats
    } catch (error) {
      console.error('Import error:', error);
      toast({
        title: "Import Failed",
        description: error.message || 'An unexpected error occurred. Please try again.',
        variant: "destructive"
      });
    } finally {
      setImportLoading(false);
    }
  };

  const handleClearAndRefresh = async () => {
    const confirmed = await showConfirmation({
      title: 'Archive All & Run Fresh Import',
      description: 'Archive the current active article pool, then run a fresh news import. Existing articles remain available in the archive.',
      variant: 'warning',
      confirmText: 'Archive All & Run Fresh Import',
      cancelText: 'Cancel'
    });
    
    if (!confirmed) return;
    
    setImportLoading(true);
    setImportResult(null);
    logActivity('Archive & Refresh', 'Started archiving all articles and importing fresh news');
    
    try {
      const response = await fetch(`${getApiUrl()}/api/admin/clear-and-refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem(TOKEN_KEY)}`
        }
      });
      
      // Check if response is ok before trying to parse JSON
      if (!response.ok) {
        let errorMessage = 'Archive and refresh failed';
        try {
          const errorData = await response.json();
          errorMessage = errorData.detail || errorMessage;
        } catch {
          errorMessage = `Server error: ${response.status} ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }
      
      const data = await response.json();
      setImportResult(data);
      toast({
        title: "Archive & Fresh Import Complete",
        description: `Archived ${data.archived} articles and imported ${data.articles_imported} fresh articles`
      });
      fetchAllData(); // Refresh stats
    } catch (error) {
      console.error('Archive & Refresh error:', error);
      toast({
        title: "Refresh Failed",
        description: error.message || 'An unexpected error occurred. Please try again.',
        variant: "destructive"
      });
    } finally {
      setImportLoading(false);
    }
  };

  // Backfill Locations Handler - assigns location tags to articles based on content
  const [backfillLoading, setBackfillLoading] = useState(false);
  const handleBackfillLocations = async () => {
    const confirmed = await showConfirmation({
      title: 'Recalculate Article Locations',
      description: 'Review existing article text and update recognised location tags for Chester, Warrington, Crewe, Macclesfield, Wilmslow, Knutsford and Northwich.',
      variant: 'default',
      confirmText: 'Recalculate Locations',
      cancelText: 'Cancel'
    });
    
    if (!confirmed) return;
    
    setBackfillLoading(true);
    logActivity('Location Backfill', 'Started scanning articles for location tags');
    
    try {
      const response = await fetch(`${getApiUrl()}/api/admin/backfill-locations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        }
      });
      
      if (!response.ok) {
        let errorMessage = 'Location backfill failed';
        try {
          const errorData = await response.json();
          errorMessage = errorData.detail || errorMessage;
        } catch {
          errorMessage = `Server error: ${response.status} ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }
      
      const data = await response.json();
      const results = data.results || {};
      const locationCounts = results.location_counts || {};
      
      // Build location summary
      const locationSummary = Object.entries(locationCounts)
        .sort((a, b) => b[1] - a[1])
        .map(([loc, count]) => `${loc}: ${count}`)
        .join(', ');
      
      toast({
        title: "Location Backfill Complete",
        description: `Updated ${results.articles_updated + results.archived_updated} articles. Locations: ${locationSummary || 'None found'}`
      });
      
      logActivity('Location Backfill', `Completed: ${results.articles_updated} active + ${results.archived_updated} archived articles tagged`);
      fetchAllData(); // Refresh stats
    } catch (error) {
      console.error('Location backfill error:', error);
      toast({
        title: "Backfill Failed",
        description: error.message || 'An unexpected error occurred. Please try again.',
        variant: "destructive"
      });
    } finally {
      setBackfillLoading(false);
    }
  };

  // Breaking News Handler with confirmation
  const handleSendBreakingNews = async () => {
    const headline = document.getElementById('breaking-headline')?.value;
    const bulletsText = document.getElementById('breaking-bullets')?.value;
    const articleUrl = document.getElementById('breaking-url')?.value;
    
    if (!headline) {
      toast({ title: "Enter headline", description: "Please enter a headline", variant: "destructive" });
      return;
    }
    
    const bulletPoints = bulletsText?.split('\n').filter(b => b.trim()) || [];
    if (bulletPoints.length === 0) {
      toast({ title: "Enter details", description: "Please add at least one 'What we know' point", variant: "destructive" });
      return;
    }
    
    const confirmed = await showConfirmation({
      title: '🚨 Send Breaking News Alert',
      description: `This will send an URGENT alert to ALL subscribers with Breaking News enabled.\n\nHeadline: "${headline}"\n\nThis should only be used for genuine emergencies. Are you sure?`,
      variant: 'destructive',
      confirmText: 'Send Breaking News',
      cancelText: 'Cancel'
    });
    
    if (!confirmed) return;
    
    setActionLoading('breaking-news');
    logActivity('Breaking News', `Sent: ${headline}`);
    
    try {
      const res = await fetch(`${getApiUrl()}/api/send-breaking-news`, {
        method: 'POST',
        headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({
          headline,
          bullet_points: bulletPoints,
          article_url: articleUrl || null
        })
      });
      const data = await res.json();
      if (data.success) {
        toast({
          title: "🚨 Breaking News Sent",
          description: data.message
        });
        document.getElementById('breaking-headline').value = '';
        document.getElementById('breaking-bullets').value = '';
        document.getElementById('breaking-url').value = '';
      } else {
        toast({ title: "❌ Failed", description: data.detail || data.message, variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "❌ Error", description: error.message, variant: "destructive" });
    } finally {
      setActionLoading(null);
    }
  };

  // Announcement Email Handler with confirmation
  const handleSendAnnouncement = async () => {
    const confirmed = await showConfirmation({
      title: 'Send Migration Announcement',
      description: 'This will send a one-time announcement to ALL subscribers informing them about the new email schedule (Daily Brief, Weekly Roundup, Breaking News). All subscribers will be migrated to The Daily Brief by default.\n\nThis should only be done once. Are you sure?',
      variant: 'warning',
      confirmText: 'Send Announcement',
      cancelText: 'Cancel'
    });
    
    if (!confirmed) return;
    
    setActionLoading('announcement');
    logActivity('Announcement', 'Sent migration announcement to all subscribers');
    
    try {
      const res = await fetch(`${getApiUrl()}/api/send-announcement-email`, {
        method: 'POST',
        headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (data.success) {
        toast({
          title: "✅ Announcement Sent",
          description: data.message
        });
      } else {
        toast({ title: "❌ Failed", description: data.detail || data.message, variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "❌ Error", description: error.message, variant: "destructive" });
    } finally {
      setActionLoading(null);
    }
  };

  // Site Update Part 1 (Day 3 style) - broadcast tool (currently sends to ALL subscribers)
  const handleSendSiteUpdatePart1 = async () => {
    const confirmed = await showConfirmation({
      title: 'Send Site Update (Part 1)',
      description: "This will send Site Update (Part 1) to ALL subscribers. Continue?",
      variant: 'warning',
      confirmText: 'Send Part 1',
      cancelText: 'Cancel'
    });

    if (!confirmed) return;

    setActionLoading('site-update-part1');
    logActivity('Site Update Part 1', 'Sent Site Update (Part 1) to all subscribers');

    try {
      const res = await fetch(`${getApiUrl()}/api/send-site-update-part1`, {
        method: 'POST',
        headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (data.success) {
        toast({ title: "✅ Site Update (Part 1) Sent", description: data.message });
      } else {
        toast({ title: "❌ Failed", description: data.detail || data.message || "Failed to send", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "❌ Error", description: error.message, variant: "destructive" });
    } finally {
      setActionLoading(null);
    }
  };

  // Site Update Part 2 (Day 7 style) - broadcast tool (currently sends to ALL subscribers)
  const handleSendSiteUpdatePart2 = async () => {
    const confirmed = await showConfirmation({
      title: 'Send Site Update (Part 2)',
      description: "This will send Site Update (Part 2) to ALL subscribers. Continue?",
      variant: 'warning',
      confirmText: 'Send Part 2',
      cancelText: 'Cancel'
    });

    if (!confirmed) return;

    setActionLoading('site-update-part2');
    logActivity('Site Update Part 2', 'Sent Site Update (Part 2) to all subscribers');

    try {
      const res = await fetch(`${getApiUrl()}/api/send-site-update-part2`, {
        method: 'POST',
        headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (data.success) {
        toast({ title: "✅ Site Update (Part 2) Sent", description: data.message });
      } else {
        toast({ title: "❌ Failed", description: data.detail || data.message || "Failed to send", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "❌ Error", description: error.message, variant: "destructive" });
    } finally {
      setActionLoading(null);
    }
  };


  // Manual Campaign Email Handlers (test + send all)
  const handleCampaignSendTest = async () => {
    const confirmed = await showConfirmation({
      title: 'Send Test Campaign Email',
      description: `This will send a test email to: ${campaignTestEmail || 'your admin email'}. Continue?`,
      variant: 'warning',
      confirmText: 'Send Test',
      cancelText: 'Cancel'
    });
    if (!confirmed) return;

    setActionLoading('campaign-test');
    logActivity('Campaign Test', `Subject: ${campaignSubject}`);

    try {
      const res = await fetch(`${getApiUrl()}/api/admin/send-campaign-email`, {
        method: 'POST',
        headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: campaignSubject,
          html: campaignHtml,
          text: campaignText,
          mode: 'test',
          test_email: campaignTestEmail
        })
      });
      const data = await res.json();
      if (data.success) {
        toast({ title: "✅ Test Sent", description: data.message });
      } else {
        toast({ title: "❌ Failed", description: data.detail || data.message, variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "❌ Error", description: error.message, variant: "destructive" });
    } finally {
      setActionLoading(null);
    }
  };

  const handleCampaignSendAll = async () => {
    const confirmed = await showConfirmation({
      title: 'Send Campaign to ALL Subscribers',
      description: 'This will send your custom announcement to ALL subscribers. Make sure the content is final. Continue?',
      variant: 'destructive',
      confirmText: 'Send to All',
      cancelText: 'Cancel'
    });
    if (!confirmed) return;

    setActionLoading('campaign-all');
    logActivity('Campaign All', `Subject: ${campaignSubject}`);

    try {
      const res = await fetch(`${getApiUrl()}/api/admin/send-campaign-email`, {
        method: 'POST',
        headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: campaignSubject,
          html: campaignHtml,
          text: campaignText,
          mode: 'all'
        })
      });
      const data = await res.json();
      if (data.success) {
        toast({ title: "✅ Campaign Sent", description: data.message });
        fetchEmailHistory();
        fetchEmailAnalytics();
      } else {
        toast({ title: "❌ Failed", description: data.detail || data.message, variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "❌ Error", description: error.message, variant: "destructive" });
    } finally {
      setActionLoading(null);
    }
  };


  // Job Board Handlers
  const handleCreateJob = async () => {
    if (!jobForm.title || !jobForm.company || !jobForm.description) {
      toast({ title: "Missing Fields", description: "Title, company and description are required", variant: "destructive" });
      return;
    }
    try {
      const response = await fetch(`${getApiUrl()}/api/admin/jobs`, {
        method: 'POST',
        headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify(jobForm)
      });
      const data = await response.json();
      if (data.success) {
        toast({ title: "✅ Job Posted", description: `${jobForm.title} has been added` });
        setShowAddJob(false);
        setJobForm({ title: '', company: '', location: 'Macclesfield', job_type: 'Full-time', salary: '', description: '', requirements: '', category: 'Other', apply_url: '', apply_email: '' });
        fetchAllData();
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to create job", variant: "destructive" });
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Delete this job listing?')) return;
    try {
      await fetch(`${getApiUrl()}/api/admin/jobs/${jobId}`, { method: 'DELETE', headers: getAuthHeaders() });
      toast({ title: "Deleted", description: "Job removed" });
      fetchAllData();
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete job", variant: "destructive" });
    }
  };

  const handleToggleJobActive = async (jobId) => {
    try {
      const response = await fetch(`${getApiUrl()}/api/admin/jobs/${jobId}/toggle`, { method: 'POST', headers: getAuthHeaders() });
      const data = await response.json();
      toast({ title: data.active ? "Activated" : "Deactivated", description: `Job is now ${data.active ? 'visible' : 'hidden'}` });
      fetchAllData();
    } catch (error) {
      toast({ title: "Error", description: "Failed to toggle job", variant: "destructive" });
    }
  };

  const handleToggleJobFeatured = async (jobId) => {
    try {
      const response = await fetch(`${getApiUrl()}/api/admin/jobs/${jobId}/feature`, { method: 'POST', headers: getAuthHeaders() });
      const data = await response.json();
      toast({ title: data.featured ? "Featured" : "Unfeatured", description: `Job is now ${data.featured ? 'featured' : 'regular'}` });
      fetchAllData();
    } catch (error) {
      toast({ title: "Error", description: "Failed to feature job", variant: "destructive" });
    }
  };

  const handleForceLiveArticle = async (articleId) => {
    setActionLoading(`force-${articleId}`);
    try {
      const authHeaders = getAuthHeaders();
      const response = await fetch(`${getApiUrl()}/api/admin/articles/${articleId}/force-live`, {
        method: 'POST',
        headers: authHeaders
      });
      const data = await response.json();

      if (response.ok) {
        toast({
          title: data.force_live ? "🚀 Forced Live" : "↩️ Removed Force Live",
          description: data.message
        });
        fetchAllData(); // refresh admin data
      } else {
        toast({ title: "❌ Error", description: data.detail || "Failed", variant: "destructive" });
      }
    } catch (e) {
      toast({ title: "❌ Error", description: "Request failed", variant: "destructive" });
    } finally {
      setActionLoading(null);
    }
  };

const handleDeleteArticle = async (articleId) => {
    setActionLoading(`delete-article-${articleId}`);
    try {
      const response = await fetch(`${getApiUrl()}/api/articles/${articleId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      
      if (response.ok) {
        toast({
          title: "Article Archived",
          description: "Article archived successfully."
        });
        setArticles(articles.filter(a => a.id !== articleId));
        setManualReviewArticles(prev => prev.filter(a => a.id !== articleId));
        fetchManualReviewArticles({ queueAfterCurrent: true });
        fetchArchivedArticles();
        fetchAllData();
      } else {
        throw new Error('Archive failed');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to archive article",
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteSelectedManualReviewArticles = async () => {
    const selectedIds = Array.from(selectedManualReviewArticles);

    if (selectedIds.length === 0) return;

    const confirmed = await showConfirmation({
      title: `Archive ${selectedIds.length} Manual Review Articles`,
      description: `Move ${selectedIds.length} selected article(s) out of Manual Review and into the archive? Shared links will remain preserved.`,
      variant: 'destructive',
      confirmText: 'Archive Selected',
      cancelText: 'Cancel'
    });

    if (!confirmed) return;

    setActionLoading('delete-selected-manual-review');

    try {
      const results = await Promise.all(
        selectedIds.map(async (articleId) => {
          const response = await fetch(`${getApiUrl()}/api/articles/${articleId}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
          });

          return {
            articleId,
            ok: response.ok
          };
        })
      );

      const deletedIds = new Set(
        results.filter(result => result.ok).map(result => result.articleId)
      );
      const failedCount = results.length - deletedIds.size;

      setManualReviewArticles(prev =>
        prev.filter(article => !deletedIds.has(article.id))
      );
      setSelectedManualReviewArticles(new Set());

      await Promise.all([
        fetchManualReviewArticles({ queueAfterCurrent: true }),
        fetchArchivedArticles(),
        fetchArticleStats()
      ]);

      if (failedCount === 0) {
        toast({
          title: "✅ Articles Archived",
          description: `${deletedIds.size} selected article(s) moved to the archive`
        });
      } else {
        toast({
          title: "⚠️ Archive Partly Completed",
          description: `${deletedIds.size} archived, ${failedCount} could not be archived`,
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "❌ Archive Failed",
        description: "Could not archive the selected articles. Please try again.",
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleUnsubscribeSubscriber = async (newsletterManagementId) => {
    const confirmed = window.confirm(
      'Unsubscribe this subscriber? They will stop receiving all newsletter emails. Their preferences and subscription history will be retained.'
    );
    if (!confirmed) return;

    setActionLoading(`unsubscribe-sub-${newsletterManagementId}`);
    try {
      const response = await fetch(
        `${getApiUrl()}/api/admin/subscribers/${encodeURIComponent(newsletterManagementId)}/unsubscribe`,
        {
        method: 'POST',
        headers: getAuthHeaders()
        }
      );
      
      if (response.ok) {
        toast({
          title: "Subscriber unsubscribed.",
          description: "Reactivation requires a verified email link."
        });
        await fetchAllData();
      } else {
        throw new Error('Unsubscribe failed');
      }
    } catch (error) {
      toast({
        title: "Could not unsubscribe subscriber. Please try again.",
        description: "No subscriber details were changed in this view.",
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-GB', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Show loading state while checking authentication
  if (authChecking) {
    return (
      <div className="min-h-screen bg-muted dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-emerald-600 mx-auto mb-4" />
          <p className="text-muted-foreground dark:text-gray-400">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // Show login form if not authenticated
  if (!isAuthenticated) {
    return (
      <div
        className="admin-mobile-scope admin-login-shell min-h-screen bg-muted dark:bg-gray-900 flex items-center justify-center p-4"
        data-testid="admin-login-shell"
      >
        <Card className="w-full max-w-md dark:bg-gray-800 dark:border-gray-700">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
              <Lock className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
            </div>
            <CardTitle className="text-2xl dark:text-white">Admin Login</CardTitle>
            <CardDescription className="dark:text-gray-400">
              Enter your credentials to access the admin dashboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-muted-foreground dark:text-gray-300 mb-1">
                  Username / Email
                </label>
                <Input
                  type="text"
                  name="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username (e.g. admin)"
                  required
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck="false"
                  className="w-full text-base dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  data-testid="admin-login-username"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground dark:text-gray-300 mb-1">
                  Password
                </label>
                <Input
                  type="password"
                  name="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="w-full text-base dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  data-testid="admin-login-password"
                />
              </div>
              <Button 
                type="submit" 
                className="w-full bg-emerald-600 hover:bg-emerald-700 h-12 text-base"
                disabled={loginLoading}
                data-testid="admin-login-submit"
              >
                {loginLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Logging in...
                  </>
                ) : (
                  <>
                    <Lock className="mr-2 h-4 w-4" />
                    Login
                  </>
                )}
              </Button>
            </form>
            <div className="mt-4 text-center">
              <Button variant="ghost" onClick={onBack} className="text-muted-foreground">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Site
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-muted dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-emerald-600 mx-auto mb-4" />
          <p className="text-muted-foreground dark:text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <HelmetProvider>
    <div className="admin-mobile-scope min-h-screen bg-muted dark:bg-gray-900" data-testid="admin-dashboard-shell">
      {/* SEO - Prevent indexing of admin pages */}
      <Helmet>
        <title>Admin Dashboard | Cheshire Today</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      
      {/* Header */}
      <div className="bg-card dark:bg-gray-800 border-b dark:border-gray-700 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-4 flex-wrap">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={onBack}
                className="flex items-center gap-2"
                data-testid="admin-back-button"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Back to Site</span>
              </Button>
              <div className="h-6 w-px bg-gray-300 hidden sm:block" />
              <h1 className="text-xl sm:text-2xl font-bold text-foreground dark:text-white flex items-center gap-2">
                <BarChart3 className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-600" />
                <span className="hidden sm:inline">Admin Dashboard</span>
                <span className="sm:hidden">Admin</span>
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => fetchAllData()}
                className="flex items-center gap-2"
                data-testid="admin-refresh-button"
              >
                <RefreshCw className="h-4 w-4" />
                <span className="hidden sm:inline">Refresh</span>
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleLogout}
                className="flex items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                data-testid="admin-logout-button"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        {/* Loading or Empty State Warning */}
        {!loading && stats && stats.articles?.total === 0 && articles.length === 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-medium text-yellow-800">Dashboard data may not have loaded correctly</p>
              <p className="text-sm text-yellow-700">Click the Refresh button above to reload data</p>
            </div>
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => fetchAllData()}
              className="border-yellow-400 text-yellow-700 hover:bg-yellow-100"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          </div>
        )}
        
        {/* Group navigation changes presentation only; workspace loaders remain explicit. */}
        <nav aria-label="Admin management areas" className="bg-card dark:bg-gray-800 rounded-lg shadow-sm border dark:border-gray-700 mb-4 p-2" data-testid="admin-navigation">
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2">
            {ADMIN_MANAGEMENT_AREAS.map(({ id, label, tab, testId, icon: Icon }) => (
              <Button
                key={id}
                variant={activeArea === id ? 'default' : 'ghost'}
                onClick={() => setActiveTab(tab)}
                aria-current={activeArea === id ? 'page' : undefined}
                className={'min-h-12 h-auto justify-start gap-2 px-3 py-2 text-left whitespace-normal ' + (activeArea === id ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'text-foreground dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700')}
                data-testid={testId}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </Button>
            ))}
          </div>
        </nav>

        <nav hidden={activeArea !== 'editorial'} aria-label="Editorial workspaces" className="mb-4 space-y-3" data-testid="admin-editorial-navigation">
          <div className="flex flex-wrap gap-2">
            <Button variant={activeTab === 'articles' ? 'default' : 'outline'} onClick={() => setActiveTab('articles')} aria-current={activeTab === 'articles' ? 'page' : undefined} className="min-h-12 h-auto whitespace-normal" data-testid="workspace-articles">Published articles</Button>
              <Button
                onClick={handleAddArticle}
                className={`bg-blue-600 hover:bg-blue-700 ${QUICK_ACTION_BUTTON_LAYOUT}`}
                data-testid="add-article-button"
              >
                <PlusCircle className="h-4 w-4" />
                <span>Add Article</span>
              </Button>
            <Button variant={activeTab === 'manual-review' ? 'default' : 'outline'} onClick={() => openArchiveWorkspace(true)} aria-current={activeTab === 'manual-review' ? 'page' : undefined} className="min-h-12 h-auto whitespace-normal" data-testid="tab-manual-review">Manual Review</Button>
            <Button variant={activeTab === 'archive' ? 'default' : 'outline'} onClick={() => openArchiveWorkspace()} aria-current={activeTab === 'archive' ? 'page' : undefined} className="min-h-12 h-auto whitespace-normal" data-testid="tab-archive">Archive</Button>
          </div>
          <p className="text-sm text-muted-foreground dark:text-gray-400" data-testid="editorial-social-publishing-guidance">
            Use Social Publishing on an article to prepare Facebook graphics and publishing copy. Cheshire Today does not publish or schedule Facebook posts automatically here.
          </p>
        </nav>

        <nav hidden={activeArea !== 'newsletter'} aria-label="Newsletter workspaces" className="mb-4" data-testid="admin-newsletter-navigation">
          <div className="flex flex-wrap gap-2">
            <Button variant={activeTab === 'subscribers' ? 'default' : 'outline'} onClick={() => setActiveTab('subscribers')} aria-current={activeTab === 'subscribers' ? 'page' : undefined} className="min-h-12 h-auto whitespace-normal" data-testid="workspace-subscribers">Subscribers</Button>
            <Button variant={activeTab === 'email-analytics' ? 'default' : 'outline'} onClick={() => setActiveTab('email-analytics')} aria-current={activeTab === 'email-analytics' ? 'page' : undefined} className="min-h-12 h-auto whitespace-normal" data-testid="tab-email-analytics">Email analytics</Button>
            <Button variant={activeTab === 'digest' ? 'default' : 'outline'} onClick={() => setActiveTab('digest')} aria-current={activeTab === 'digest' ? 'page' : undefined} className="min-h-12 h-auto whitespace-normal" data-testid="tab-digest">Campaigns and tests</Button>
          </div>
        </nav>

        <nav hidden={activeArea !== 'commercial'} aria-label="Commercial workspaces" className="mb-4" data-testid="admin-commercial-navigation">
          <div className="flex flex-wrap gap-2">
            <Button variant={activeTab === 'advertising' ? 'default' : 'outline'} onClick={() => { setActiveTab('advertising'); fetchAdvertiserLeads(); fetchSponsoredPlacements(); }} aria-current={activeTab === 'advertising' ? 'page' : undefined} className="min-h-12 h-auto whitespace-normal" data-testid="tab-advertising">Advertising enquiries and placements<Badge variant="secondary" className="ml-1">{advertiserLeads.length}</Badge></Button>
            <Button variant={activeTab === 'affiliates' ? 'default' : 'outline'} onClick={() => { setActiveTab('affiliates'); if (affiliateProducts.length === 0) fetchAffiliateProducts(); }} aria-current={activeTab === 'affiliates' ? 'page' : undefined} className="min-h-12 h-auto whitespace-normal" data-testid="tab-affiliates">Affiliate products</Button>
            <Button variant={activeTab === 'jobs' ? 'default' : 'outline'} onClick={() => setActiveTab('jobs')} aria-current={activeTab === 'jobs' ? 'page' : undefined} className="min-h-12 h-auto whitespace-normal" data-testid="tab-jobs">Job listings</Button>
          </div>
        </nav>

        <nav hidden={activeArea !== 'advanced'} aria-label="Advanced workspaces" className="mb-4" data-testid="admin-advanced-navigation">
          <div className="flex flex-wrap gap-2">
            <Button variant={activeTab === 'advanced' ? 'default' : 'outline'} onClick={() => setActiveTab('advanced')} aria-current={activeTab === 'advanced' ? 'page' : undefined} className="min-h-12 h-auto whitespace-normal" data-testid="tab-advanced-controls">Operational controls</Button>
            <Button variant={activeTab === 'newsimport' ? 'default' : 'outline'} onClick={() => setActiveTab('newsimport')} aria-current={activeTab === 'newsimport' ? 'page' : undefined} className="min-h-12 h-auto whitespace-normal" data-testid="tab-newsimport">News Import and RSS</Button>
            <Button variant={activeTab === 'legacy-operations' ? 'default' : 'outline'} onClick={() => setActiveTab('legacy-operations')} aria-current={activeTab === 'legacy-operations' ? 'page' : undefined} className="min-h-12 h-auto whitespace-normal" data-testid="tab-legacy-operations">Legacy email operations</Button>
          </div>
        </nav>

        {activeTab === 'commercial' && (
          <Card className="mb-6" data-testid="admin-commercial-overview">
            <CardHeader>
              <CardTitle>Commercial management</CardTitle>
              <CardDescription>Choose advertising, affiliate products or job listings above. Each workspace retains its existing approval and reporting controls.</CardDescription>
            </CardHeader>
          </Card>
        )}

        {activeTab === 'overview' && (
          <Card className="mb-6" data-testid="admin-daily-management">
            <CardHeader>
              <CardTitle className="text-lg">Daily management</CardTitle>
              <CardDescription>Open an existing workspace without running an operational action.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                <Button variant="outline" onClick={() => setActiveTab('articles')} className="h-auto min-h-12 justify-start gap-2 px-4 py-3 text-left whitespace-normal" data-testid="admin-shortcut-articles">
                  <FileText className="h-4 w-4 shrink-0 text-emerald-600" />
                  Articles
                </Button>
                <Button variant="outline" onClick={() => openArchiveWorkspace(true)} className="h-auto min-h-12 justify-start gap-2 px-4 py-3 text-left whitespace-normal" data-testid="admin-shortcut-manual-review">
                  <Archive className="h-4 w-4 shrink-0 text-emerald-600" />
                  Manual Review
                </Button>
                <Button variant="outline" onClick={() => setActiveTab('subscribers')} className="h-auto min-h-12 justify-start gap-2 px-4 py-3 text-left whitespace-normal" data-testid="admin-shortcut-newsletter">
                  <Users className="h-4 w-4 shrink-0 text-emerald-600" />
                  Newsletter management
                </Button>
                <Button variant="outline" onClick={() => setActiveTab('analytics')} className="h-auto min-h-12 justify-start gap-2 px-4 py-3 text-left whitespace-normal" data-testid="admin-shortcut-analytics">
                  <TrendingUp className="h-4 w-4 shrink-0 text-emerald-600" />
                  Analytics
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Overview statistics remain unchanged, without preceding management workspaces. */}
        {activeTab === 'overview' && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6" data-testid="admin-statistics">
          <StatCard 
            title="Total Articles" 
            value={stats?.articles?.total || 0} 
            icon={FileText} 
            color="bg-emerald-100 text-emerald-600" 
          />
          <StatCard 
            title="Subscribers" 
            value={stats?.subscribers?.total || 0} 
            icon={Users} 
            color="bg-blue-100 text-blue-600" 
          />
          <StatCard 
            title="Categories" 
            value={Object.keys(stats?.articles?.by_category || {}).length} 
            icon={Newspaper} 
            color="bg-purple-100 text-purple-600" 
          />
          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground dark:text-gray-400">Last Article</p>
                  <p className="text-xs sm:text-sm font-medium text-foreground dark:text-white">
                    {formatDate(stats?.latest_article_date).split(',')[0]}
                  </p>
                </div>
                <div className="h-10 w-10 sm:h-12 sm:w-12 bg-orange-100 rounded-full flex items-center justify-center">
                  <Clock className="h-5 w-5 sm:h-6 sm:w-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        )}

        {activeTab === 'overview' && (
          <OperationalActivityPanel getAuthHeaders={getAuthHeaders} sessionKey={TOKEN_KEY} />
        )}

        {/* Original operational actions remain together behind the Stage 1 disclosure. */}
        {activeTab === 'advanced' && (
        <Card className="mb-6" data-testid="admin-advanced-tools">
          <details>
            <summary className="cursor-pointer rounded-lg px-4 py-3 text-sm font-semibold text-foreground dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2" data-testid="admin-advanced-tools-toggle">
              Advanced Tools
              <span className="mt-1 block text-xs font-normal text-muted-foreground dark:text-gray-400">
                Imports, newsletter sending and content maintenance
              </span>
            </summary>
            <CardContent className="pt-4">
              <p className="mb-4 text-sm text-muted-foreground dark:text-gray-400">
                These existing controls can publish, send or remove content. Use only for the intended operation.
              </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">


              <Button 
                onClick={handleGenerateArticles}
                disabled={actionLoading === 'generate'}
                className={`bg-emerald-600 hover:bg-emerald-700 ${QUICK_ACTION_BUTTON_LAYOUT}`}
                data-testid="generate-articles-button"
              >
                {actionLoading === 'generate' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <TrendingUp className="h-4 w-4" />
                )}
                <span>Run Hybrid Import</span>
              </Button>
              
              <Button 
                onClick={handleSendDigest}
                disabled={actionLoading === 'digest'}
                className={`bg-orange-600 hover:bg-orange-700 ${QUICK_ACTION_BUTTON_LAYOUT}`}
                data-testid="send-digest-button"
              >
                {actionLoading === 'digest' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Mail className="h-4 w-4" />
                )}
                <span>Send Daily Brief</span>
              </Button>
              
              <Button 
                onClick={handlePostToTwitter}
                disabled={actionLoading === 'twitter'}
                className={`bg-sky-500 hover:bg-sky-600 ${QUICK_ACTION_BUTTON_LAYOUT}`}
                data-testid="post-to-twitter-button"
              >
                {actionLoading === 'twitter' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Twitter className="h-4 w-4" />
                )}
                <span>Post to Twitter</span>
              </Button>
              
              <Button 
                onClick={handleCleanupDuplicates}
                disabled={actionLoading === 'cleanup'}
                className={`bg-red-600 hover:bg-red-700 ${QUICK_ACTION_BUTTON_LAYOUT}`}
                data-testid="cleanup-duplicates-button"
              >
                {actionLoading === 'cleanup' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
                <span>Remove Duplicates</span>
              </Button>
              
              <Button 
                onClick={handleFixMismatchedContent}
                disabled={actionLoading === 'fix-content'}
                className={`bg-orange-500 hover:bg-orange-600 ${QUICK_ACTION_BUTTON_LAYOUT}`}
                data-testid="fix-content-button"
              >
                {actionLoading === 'fix-content' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FileText className="h-4 w-4" />
                )}
                <span>Archive Legacy Content</span>
              </Button>
              
              <Button 
                onClick={handleRemoveProductArticles}
                disabled={actionLoading === 'remove-products'}
                className={`bg-purple-600 hover:bg-purple-700 ${QUICK_ACTION_BUTTON_LAYOUT}`}
                data-testid="remove-products-button"
              >
                {actionLoading === 'remove-products' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShoppingBag className="h-4 w-4" />
                )}
                <span>Remove Product Articles</span>
              </Button>
              
              <Button 
                onClick={handleSyncRSS}
                disabled={actionLoading === 'sync-rss'}
                className={`bg-cyan-600 hover:bg-cyan-700 ${QUICK_ACTION_BUTTON_LAYOUT}`}
                data-testid="sync-rss-button"
              >
                {actionLoading === 'sync-rss' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
                <span>Run RSS Sync</span>
              </Button>
            </div>
            </CardContent>
          </details>
        </Card>

        )}

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <Card>
            <CardHeader>
              <CardTitle>Articles by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {Object.entries(stats?.articles?.by_category || {}).map(([category, count]) => (
                  <div key={category} className="bg-muted rounded-lg p-3 text-center">
                    <p className="text-2xl font-bold text-foreground">{count}</p>
                    <p className="text-sm text-muted-foreground">{category}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === 'articles' && (
          <div className="space-y-4">
            {/* Sub-tabs and Search Bar */}
            <Card>
              <CardContent className="pt-4">
                <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                  {/* Sub-tabs */}
                  <div className="min-w-0 w-full flex-1">
                    <p id="admin-category-count-scope" className="mb-2 text-xs text-muted-foreground dark:text-gray-400">
                      Counts reflect loaded articles, not database totals.
                    </p>
                  <div role="group" aria-label="Filter loaded articles by category" aria-describedby="admin-category-count-scope" className="flex flex-wrap gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
                    {ARTICLE_CATEGORY_FILTERS.map(tab => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setArticleSubTab(tab.id)}
                        aria-pressed={articleSubTab === tab.id}
                        className={`min-h-[44px] px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                          articleSubTab === tab.id 
                            ? 'bg-card dark:bg-gray-700 text-emerald-600 shadow-sm' 
                            : 'text-muted-foreground dark:text-gray-400 hover:text-foreground dark:hover:text-white'
                        }`}
                      >
                        {tab.label} ({tab.id === 'all' ? articles.length : articles.filter(a => articleCategoryFilterId(a.category) === tab.id).length})
                      </button>
                    ))}
                  </div>
                  </div>
                  
                  {/* Search and Bulk Actions */}
                  <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Search articles..."
                        value={articleSearch}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (adminArticleQueryRef.current !== value.trim()) {
                            adminArticleRequestRef.current += 1;
                            currentAdminArticleSearchRef.current = null;
                          }
                          adminArticleQueryRef.current = value.trim();
                          setArticleSearch(value);
                        }}
                        className="pl-9 bg-card dark:bg-gray-700"
                        data-testid="admin-article-search"
                      />
                    </div>
                    {selectedArticles.size > 0 && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleArchiveSelectedArticles}
                        aria-describedby="article-selection-scope"
                        disabled={actionLoading === 'archive-selected'}
                        className="text-amber-600 border-amber-300"
                      >
                        {actionLoading === 'archive-selected' ? (
                          <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                        ) : (
                          <Archive className="h-4 w-4 mr-1" />
                        )}
                        Archive Selected ({selectedArticles.size})
                      </Button>
                    )}
                  </div>
                </div>
                <div id="article-selection-scope" className="mt-3 space-y-1 text-xs text-muted-foreground dark:text-gray-400" data-testid="article-selection-scope" aria-live="polite">
                  <p>Select all loaded replaces the selection with every loaded article, not just the visible articles.</p>
                  <p>
                      Selected: {selectedArticles.size} total; {selectedVisibleArticleIds.size} visible.
                      {selectedLoadedArticleIds.size > selectedVisibleArticleIds.size && ` ${selectedLoadedArticleIds.size - selectedVisibleArticleIds.size} hidden by the category filter.`}
                      {selectedArticles.size > selectedLoadedArticleIds.size && ` ${selectedArticles.size - selectedLoadedArticleIds.size} outside the loaded results.`}
                  </p>
                  {selectedArticles.size > 0 && <p>Archive Selected applies to the full selection, including selected articles not visible here.</p>}
                </div>
              </CardContent>
            </Card>

            {/* Articles List */}
            <Card>
              <CardHeader className="pb-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle>Articles</CardTitle>
                    <CardDescription>Manage your news articles</CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (selectedArticles.size === articles.length) {
                        setSelectedArticles(new Set());
                      } else {
                        setSelectedArticles(new Set(articles.map(a => a.id)));
                      }
                    }}
                    className="text-muted-foreground"
                    aria-describedby="article-selection-scope"
                  >
                    {selectedArticles.size === articles.length ? (
                      <><Square className="h-4 w-4 mr-1" /> Clear selection ({selectedArticles.size})</>
                    ) : (
                      <><CheckSquare className="h-4 w-4 mr-1" /> Select all loaded ({articles.length})</>
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-[600px] overflow-x-hidden overflow-y-auto">
                  {articles
                    .filter(article => {
                      return articleSubTab === 'all' || articleCategoryFilterId(article.category) === articleSubTab;
                    })
                    .map((article) => (
                    <div 
                      key={article._id || article.id} 
                      className={`grid w-full min-w-0 max-w-full grid-cols-[auto_4rem_minmax(0,1fr)] items-start gap-3 overflow-hidden p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors border sm:flex sm:items-center sm:gap-4 ${
                        selectedArticles.has(article.id) 
                          ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-300 dark:border-emerald-700' 
                        : 'bg-muted dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                      }`}
                      data-testid={`article-row-${article.id}`}
                    >
                      {/* Checkbox */}
                      <button
                        onClick={() => {
                          const newSelected = new Set(selectedArticles);
                          if (newSelected.has(article.id)) {
                            newSelected.delete(article.id);
                          } else {
                            newSelected.add(article.id);
                          }
                          setSelectedArticles(newSelected);
                        }}
                        className="flex-shrink-0"
                      >
                        {selectedArticles.has(article.id) ? (
                          <CheckSquare className="h-5 w-5 text-emerald-600" />
                        ) : (
                          <Square className="h-5 w-5 text-gray-400" />
                        )}
                      </button>
                      
                      <img 
                        src={article.image} 
                        alt={article.title}
                        className="h-16 w-16 shrink-0 object-cover rounded-lg"
                        data-testid={`article-row-image-${article.id}`}
                      />
                      <div
                        className="min-w-0 sm:flex-1"
                        data-testid={`article-row-content-${article.id}`}
                      >
                        <h4
                          className="min-w-0 break-words font-medium text-foreground line-clamp-2 dark:text-white sm:line-clamp-1"
                          data-testid={`article-row-title-${article.id}`}
                        >
                          {article.title}
                        </h4>
                        <div className="flex min-w-0 max-w-full items-center gap-2 mt-1 flex-wrap">
                          <Badge
                            variant="secondary"
                            className="max-w-full whitespace-normal break-words text-xs"
                            data-testid={`article-row-category-${article.id}`}
                          >
                            {getCategoryDisplayLabel(article.category)}
                          </Badge>
                          <span className="text-xs text-muted-foreground dark:text-gray-400">
                            {formatDate(article.publishedDate)}
                          </span>
                          {article.ai_review_risk_level && (
                            <Badge
                              variant="outline"
                              data-testid={`article-row-ai-status-${article.id}`}
                              className={`min-w-0 max-w-full whitespace-normal break-words text-xs ${
                                article.ai_review_risk_level === 'high'
                                  ? 'border-red-300 text-red-700 bg-red-50'
                                  : article.ai_review_risk_level === 'medium'
                                    ? 'border-amber-300 text-amber-700 bg-amber-50'
                                    : 'border-emerald-300 text-emerald-700 bg-emerald-50'
                              }`}
                            >
                              AI: {article.ai_review_risk_level} · {article.ai_review_recommended_action || 'reviewed'}
                            </Badge>
                          )}
                          {article.view_count > 0 && (
                            <span className="text-xs text-muted-foreground dark:text-gray-400 flex items-center gap-1">
                              <Eye className="h-3 w-3" /> {article.view_count}
                            </span>
                          )}
                        </div>
                        {article.ai_review_result?.editor_notes && (
                          <p className="text-xs text-muted-foreground dark:text-gray-400 mt-1 line-clamp-2">
                            ChatGPT: {article.ai_review_result.editor_notes}
                          </p>
                        )}
                      </div>
                      <div
                        className={`col-span-full grid w-full min-w-0 ${article.mongo_id ? 'grid-cols-3' : 'grid-cols-2'} gap-2 sm:flex sm:w-auto sm:items-center`}
                        data-testid={`article-row-actions-${article.id}`}
                      >
                        <Button
                          size="sm"
                          onClick={() => handleEditArticle(article, 'articles')}
                          className="min-h-11 w-full gap-1 px-2 bg-blue-600 text-white hover:bg-blue-700 sm:min-h-0 sm:w-auto"
                          data-testid={`edit-article-${article.id}`}
                          title="Edit article"
                          aria-label={`Edit ${article.title}`}
                        >
                          <Edit className="hidden h-4 w-4 sm:block" />
                          Edit
                        </Button>
                        {article.mongo_id && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSocialPublishingArticle(article)}
                            className="min-h-11 w-full gap-1 px-2 text-blue-700 hover:bg-blue-50 border-blue-200 dark:text-blue-300 dark:hover:bg-gray-700 sm:min-h-0 sm:w-auto"
                            title="Social Publishing"
                            aria-label={`Social Publishing for ${article.title}`}
                            data-testid={`social-publishing-${article.mongo_id}`}
                          >
                            <ImageIcon className="hidden h-4 w-4 sm:block" />
                            Social
                          </Button>
                        )}
                        <DropdownMenu modal={false}>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              className="min-h-11 w-full gap-1 px-2 sm:min-h-0 sm:w-auto"
                              title="More article actions"
                              id={`article-row-more-${article.id}`}
                              aria-label={`More actions for ${article.title}`}
                              data-testid={`article-row-more-${article.id}`}
                            >
                              More
                              <ChevronDown className="h-3 w-3 shrink-0" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            collisionPadding={12}
                            className="w-64 max-w-[calc(100vw-2rem)] dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            aria-label={`More actions for ${article.title}`}
                            data-testid={`article-row-more-menu-${article.id}`}
                          >
                            <DropdownMenuLabel>Editorial check</DropdownMenuLabel>
                            <DropdownMenuItem
                              onSelect={() => handleAIReviewArticle(article._id || article.id)}
                              disabled={actionLoading === `ai-review-${article.id}`}
                              className="min-h-11 whitespace-normal text-purple-700 focus:bg-purple-50 dark:text-purple-300 dark:focus:bg-gray-700"
                              title="Check with ChatGPT"
                            >
                              {actionLoading === `ai-review-${article.id}` ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <AlertCircle className="h-4 w-4" />
                              )}
                              Check with ChatGPT
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuLabel>Changes public visibility</DropdownMenuLabel>
                            <DropdownMenuItem
                              onSelect={() => handleForceLiveArticle(article.id)}
                              disabled={actionLoading === `force-${article.id}`}
                              className="min-h-11 whitespace-normal text-amber-800 focus:bg-amber-50 dark:text-amber-300 dark:focus:bg-gray-700"
                              title="Force show on homepage"
                            >
                              {actionLoading === `force-${article.id}` ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Zap className="h-4 w-4" />
                              )}
                              Force show on homepage
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={async () => {
                                publishedRowConfirmationTriggerRef.current = document.getElementById(`article-row-more-${article.id}`);
                                const confirmed = await showConfirmation({
                                  title: 'Send Article to Manual Review',
                                  description: `Move "${article.title}" out of the public site and into Manual Review for editing?`,
                                  variant: 'warning',
                                  confirmText: 'Send to Manual Review',
                                  cancelText: 'Cancel'
                                });
                                if (confirmed) {
                                  handleMoveToManualReview(
                                    article.mongo_id || article._id || article.id
                                  );
                                }
                              }}
                              disabled={actionLoading === `manual-review-${article.id}`}
                              className="min-h-11 whitespace-normal text-amber-800 focus:bg-amber-50 dark:text-amber-300 dark:focus:bg-gray-700"
                              title="Send article to Manual Review"
                              data-testid={`manual-review-article-${article.id}`}
                            >
                              {actionLoading === `manual-review-${article.id}` ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <AlertCircle className="h-4 w-4" />
                              )}
                              Send to Manual Review
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuLabel>Archive</DropdownMenuLabel>
                            <DropdownMenuItem
                              onSelect={async () => {
                                publishedRowConfirmationTriggerRef.current = document.getElementById(`article-row-more-${article.id}`);
                                const confirmed = await showConfirmation({
                                  title: 'Archive Article',
                                  description: `Archive "${article.title}"? It will remain available in the archive.`,
                                  variant: 'destructive',
                                  confirmText: 'Archive Article',
                                  cancelText: 'Cancel'
                                });
                                if (confirmed) {
                                  handleDeleteArticle(article.id);
                                }
                              }}
                              disabled={actionLoading === `delete-article-${article.id}`}
                              className="min-h-11 whitespace-normal text-red-700 focus:bg-red-50 dark:text-red-300 dark:focus:bg-gray-700"
                              title="Archive article"
                              data-testid={`delete-article-${article.id}`}
                            >
                              {actionLoading === `delete-article-${article.id}` ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Archive className="h-4 w-4" />
                              )}
                              Archive article
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  ))}
                {hasMoreArticles && articles.length >= 50 && (
                  <div className="pt-4 text-center">
                    <Button 
                      variant="outline" 
                      onClick={loadMoreArticles}
                      disabled={currentAdminArticleSearchRef.current !== String(articleSearch || '').trim()}
                      className="w-full"
                    >
                      <ChevronDown className="h-4 w-4 mr-2" />
                      Load More Articles
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
          </div>
        )}

        {activeTab === 'subscribers' && (
          <Card>
            <CardHeader>
              <CardTitle>Email Subscribers</CardTitle>
              <CardDescription>Manage newsletter subscribers</CardDescription>
            </CardHeader>
            <CardContent>
              {subscribers.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Mail className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                  <p>No subscribers yet</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {subscribers.map((subscriber) => (
                    <div 
                      key={subscriber.email} 
                      className="flex items-center justify-between p-3 bg-muted rounded-lg"
                      data-testid={`subscriber-row-${subscriber.email}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <Mail className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{subscriber.email}</p>
                          <p className="text-xs text-muted-foreground">
                            Subscribed: {formatDate(subscriber.subscribed_at)}
                          </p>
                          <p className="text-xs font-medium text-muted-foreground">
                            {subscriber.active === false ? 'Unsubscribed' : 'Active'}
                          </p>
                          {subscriber.active === false && (
                            <p className="text-xs text-muted-foreground">
                              Reactivation requires a verified email link.
                            </p>
                          )}
                          {subscriber.active !== false
                            && !CANONICAL_NEWSLETTER_MANAGEMENT_ID_PATTERN.test(
                              subscriber.newsletter_management_id || ''
                            ) && (
                            <p
                              className="text-xs text-amber-700 dark:text-amber-300"
                              data-testid={`subscriber-management-id-guidance-${subscriber.email}`}
                            >
                              Management ID unavailable — subscriber migration or repair is required.
                            </p>
                          )}
                        </div>
                      </div>
                      {subscriber.active !== false
                        && CANONICAL_NEWSLETTER_MANAGEMENT_ID_PATTERN.test(
                          subscriber.newsletter_management_id || ''
                        ) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleUnsubscribeSubscriber(
                            subscriber.newsletter_management_id
                          )}
                          disabled={actionLoading === `unsubscribe-sub-${subscriber.newsletter_management_id}`}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          title="Unsubscribe subscriber"
                          aria-label="Unsubscribe subscriber"
                          data-testid={`unsubscribe-subscriber-${subscriber.newsletter_management_id}`}
                        >
                          {actionLoading === `unsubscribe-sub-${subscriber.newsletter_management_id}` ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <UserMinus className="h-4 w-4" />
                          )}
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Digest Tab Content */}
        {activeTab === 'digest' && (
          <div className="space-y-6">
            {/* New Email Strategy Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5 text-blue-600" />
                  Email Programme
                </CardTitle>
                <CardDescription>
                  Quality over quantity - Daily Brief, Weekly Roundup, Breaking News Alerts
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 text-center border-2 border-blue-200 dark:border-blue-800">
                    <div className="h-10 w-10 bg-blue-100 dark:bg-blue-800 rounded-full flex items-center justify-center mx-auto mb-2">
                      <Sun className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <p className="font-bold text-blue-700 dark:text-blue-300">Morning</p>
                    <p className="text-sm text-blue-600 dark:text-blue-400">The Daily Brief</p>
                    <p className="text-xs text-muted-foreground dark:text-gray-400 mt-1">Every morning</p>
                  </div>
                  <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 text-center border-2 border-purple-200 dark:border-purple-800">
                    <div className="h-10 w-10 bg-purple-100 dark:bg-purple-800 rounded-full flex items-center justify-center mx-auto mb-2">
                      <CalendarIcon className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <p className="font-bold text-purple-700 dark:text-purple-300">Sunday morning</p>
                    <p className="text-sm text-purple-600 dark:text-purple-400">Weekly Roundup</p>
                    <p className="text-xs text-muted-foreground dark:text-gray-400 mt-1">Every Sunday</p>
                  </div>
                  <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 text-center border-2 border-red-200 dark:border-red-800">
                    <div className="h-10 w-10 bg-red-100 dark:bg-red-800 rounded-full flex items-center justify-center mx-auto mb-2">
                      <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
                    </div>
                    <p className="font-bold text-red-700 dark:text-red-300">Manual</p>
                    <p className="text-sm text-red-600 dark:text-red-400">Breaking News</p>
                    <p className="text-xs text-muted-foreground dark:text-gray-400 mt-1">High priority only</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Test Digest Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Send className="h-5 w-5 text-amber-600" />
                  Test Daily Brief
                </CardTitle>
                <CardDescription>
                  Send a test email to yourself before sending to all subscribers
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Input
                      type="text"
                      placeholder="your@email.com"
                      defaultValue="news@cheshiretoday.co.uk"
                      className="flex-1 bg-card dark:bg-gray-700 text-foreground dark:text-white"
                      id="test-digest-email"
                      data-testid="test-digest-email-input"
                    />
                    <Button
                      onClick={async () => {
                        const testEmail = document.getElementById('test-digest-email').value;
                        if (!testEmail) {
                          toast({ title: "Enter email", description: "Please enter an email address", variant: "destructive" });
                          return;
                        }
                        setActionLoading('test-digest');
                        try {
                          const res = await fetch(`${getApiUrl()}/api/send-digest-test?test_email=${encodeURIComponent(testEmail)}`, {
                            method: 'POST',
                            headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' }
                          });
                          const data = await res.json();
                          if (data.success) {
                            toast({
                              title: "✅ Test Sent",
                              description: `Sent to ${testEmail}. Check your inbox!`
                            });
                          } else {
                            toast({ title: "❌ Failed", description: data.detail || "Failed to send", variant: "destructive" });
                          }
                        } catch (error) {
                          toast({ title: "❌ Error", description: error.message, variant: "destructive" });
                        } finally {
                          setActionLoading(null);
                        }
                      }}
                      disabled={actionLoading === 'test-digest'}
                      className="bg-amber-600 hover:bg-amber-700"
                      data-testid="send-test-digest-button"
                    >
                      {actionLoading === 'test-digest' ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <Send className="h-4 w-4 mr-2" />
                          Send Test
                        </>
                      )}
                    </Button>
                    <Button
                      onClick={async () => {
                        const testEmail = document.getElementById('test-digest-email').value;
                        if (!testEmail) {
                          toast({ title: "Enter email", description: "Please enter an email address", variant: "destructive" });
                          return;
                        }
                        setActionLoading('test-weekly-roundup');
                        try {
                          const res = await fetch(`${getApiUrl()}/api/send-weekly-roundup-test?test_email=${encodeURIComponent(testEmail)}`, {
                            method: 'POST',
                            headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' }
                          });
                          const data = await res.json();
                          if (data.success) {
                            toast({
                              title: "✅ Weekly Test Sent",
                              description: `Sent to ${testEmail}. Check your inbox!`
                            });
                          } else {
                            toast({ title: "❌ Failed", description: data.detail || data.message || "Failed to send", variant: "destructive" });
                          }
                        } catch (error) {
                          toast({ title: "❌ Error", description: error.message, variant: "destructive" });
                        } finally {
                          setActionLoading(null);
                        }
                      }}
                      disabled={actionLoading === 'test-weekly-roundup'}
                      variant="outline"
                      data-testid="send-test-weekly-roundup-button"
                    >
                      {actionLoading === 'test-weekly-roundup' ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <Send className="h-4 w-4 mr-2" />
                          Send Weekly Test
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Breaking News Alert */}
            <Card className="border-2 border-red-200 dark:border-red-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-700 dark:text-red-400">
                  <AlertTriangle className="h-5 w-5" />
                  Send Breaking News Alert
                </CardTitle>
                <CardDescription>
                  Send urgent news alert to all Breaking News subscribers. Use sparingly!
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-muted-foreground dark:text-gray-300">Headline</label>
                  <Input
                    id="breaking-headline"
                    placeholder="Major incident headline..."
                    className="bg-card dark:bg-gray-700 text-foreground dark:text-white"
                    data-testid="breaking-headline-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-muted-foreground dark:text-gray-300">What We Know (one point per line)</label>
                  <textarea
                    id="breaking-bullets"
                    rows={3}
                    placeholder="Police have confirmed an incident at...&#10;Road closures are in place on...&#10;Emergency services are on scene..."
                    className="w-full px-3 py-2 border rounded-md bg-card dark:bg-gray-700 text-foreground dark:text-white"
                    data-testid="breaking-bullets-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-muted-foreground dark:text-gray-300">Live Updates URL (optional)</label>
                  <Input
                    id="breaking-url"
                    placeholder="https://cheshiretoday.co.uk/article/..."
                    className="bg-card dark:bg-gray-700 text-foreground dark:text-white"
                    data-testid="breaking-url-input"
                  />
                </div>
                <Button
                  onClick={handleSendBreakingNews}
                  disabled={actionLoading === 'breaking-news'}
                  variant="destructive"
                  className="w-full"
                  data-testid="send-breaking-news-button"
                >
                  {actionLoading === 'breaking-news' ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 mr-2" />
                  )}
                  Send Breaking News Alert
                </Button>
              </CardContent>
            </Card>

            {/* Manual Campaign Email */}
            <Card className="border-2 border-blue-200 dark:border-blue-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
                  <Mail className="h-5 w-5" />
                  Manual Campaign Email
                </CardTitle>
                <CardDescription>
                  Create and send a custom announcement. Supports placeholders: __PREFS_URL__ and __UNSUB_URL__.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-sm">Subject</Label>
                  <Input
                    value={campaignSubject}
                    onChange={(e) => setCampaignSubject(e.target.value)}
                    className="bg-card dark:bg-gray-700 text-foreground dark:text-white"
                    data-testid="campaign-subject-input"
                    placeholder="Subject line..."
                  />
                </div>

                <div>
                  <Label className="text-sm">Test email (for Send Test)</Label>
                  <Input
                    value={campaignTestEmail}
                    onChange={(e) => setCampaignTestEmail(e.target.value)}
                    className="bg-card dark:bg-gray-700 text-foreground dark:text-white"
                    data-testid="campaign-test-email-input"
                    placeholder="you@domain.com"
                  />
                </div>

                <div>
                  <Label className="text-sm">HTML content</Label>
                  <Textarea
                    value={campaignHtml}
                    onChange={(e) => setCampaignHtml(e.target.value)}
                    rows={8}
                    className="bg-card dark:bg-gray-700 text-foreground dark:text-white font-mono text-xs"
                    data-testid="campaign-html-input"
                    placeholder="<h1>Headline</h1><p>Body...</p>"
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    Tip: include __PREFS_URL__ and __UNSUB_URL__ somewhere near the footer.
                  </p>
                </div>

                <div>
                  <Label className="text-sm">Plain text fallback</Label>
                  <Textarea
                    value={campaignText}
                    onChange={(e) => setCampaignText(e.target.value)}
                    rows={6}
                    className="bg-card dark:bg-gray-700 text-foreground dark:text-white text-xs"
                    data-testid="campaign-text-input"
                    placeholder="Plain text version..."
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    onClick={handleCampaignSendTest}
                    disabled={actionLoading === 'campaign-test' || !campaignSubject}
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                    data-testid="campaign-send-test-button"
                  >
                    {actionLoading === 'campaign-test' ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4 mr-2" />
                    )}
                    Send Test
                  </Button>

                  <Button
                    onClick={handleCampaignSendAll}
                    disabled={actionLoading === 'campaign-all' || !campaignSubject}
                    variant="destructive"
                    className="flex-1"
                    data-testid="campaign-send-all-button"
                  >
                    {actionLoading === 'campaign-all' ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 mr-2" />
                    )}
                    Send to All
                  </Button>
                </div>
              </CardContent>
            </Card>

          </div>
        )}

        {activeTab === 'email-analytics' && (
          <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-indigo-600" />
                      Email Analytics
                    </CardTitle>
                    <CardDescription>
                      Track open rates, click rates, and subscriber engagement
                    </CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={fetchEmailAnalytics}
                    disabled={emailAnalyticsLoading}
                    data-testid="refresh-email-analytics"
                  >
                    {emailAnalyticsLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <RefreshCw className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {emailAnalyticsLoading && !emailAnalytics ? (
                  <div className="text-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto text-indigo-600" />
                    <p className="mt-2 text-muted-foreground">Loading email analytics...</p>
                  </div>
                ) : emailAnalytics?.success ? (
                  <div className="space-y-6">
                    {/* Summary Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-lg p-4 text-center">
                        <p className="text-3xl font-bold text-indigo-700 dark:text-indigo-300">{emailAnalytics.summary?.total_emails_sent || 0}</p>
                        <p className="text-sm text-indigo-600 dark:text-indigo-400">Emails Sent</p>
                        <p className="text-xs text-muted-foreground">(last 30 days)</p>
                      </div>
                      <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-4 text-center">
                        <p className="text-3xl font-bold text-emerald-700 dark:text-emerald-300">{emailAnalytics.summary?.open_rate || 0}%</p>
                        <p className="text-sm text-emerald-600 dark:text-emerald-400">Open Rate</p>
                        <p className="text-xs text-muted-foreground">{emailAnalytics.summary?.unique_openers || 0} unique opens</p>
                      </div>
                      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 text-center">
                        <p className="text-3xl font-bold text-blue-700 dark:text-blue-300">{emailAnalytics.summary?.click_rate || 0}%</p>
                        <p className="text-sm text-blue-600 dark:text-blue-400">Click Rate</p>
                        <p className="text-xs text-muted-foreground">{emailAnalytics.summary?.unique_clickers || 0} clicked</p>
                      </div>
                      <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-4 text-center">
                        <p className="text-3xl font-bold text-amber-700 dark:text-amber-300">{emailAnalytics.summary?.click_to_open_rate || 0}%</p>
                        <p className="text-sm text-amber-600 dark:text-amber-400">Click-to-Open</p>
                        <p className="text-xs text-muted-foreground">engagement quality</p>
                      </div>
                    </div>

                    {/* Email Type Breakdown */}
                    {emailAnalytics.by_type && Object.keys(emailAnalytics.by_type).length > 0 && (
                      <div className="bg-muted dark:bg-gray-800 rounded-lg p-4">
                        <h4 className="font-semibold text-muted-foreground dark:text-gray-300 mb-3">Breakdown by Type</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {Object.entries(emailAnalytics.by_type).map(([type, stats]) => (
                            <div key={type} className="bg-card dark:bg-gray-700 rounded-lg p-3 border dark:border-gray-600">
                              <p className="font-medium text-gray-800 dark:text-gray-200">{type}</p>
                              <div className="flex justify-between text-sm mt-1">
                                <span className="text-muted-foreground">Sent:</span>
                                <span className="font-semibold">{stats.sent}</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Accepted:</span>
                                <span className="font-semibold text-green-600">{stats.success}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Recent Sends */}
                    {emailAnalytics.recent_sends?.length > 0 && (
                      <div>
                        <h4 className="font-semibold text-muted-foreground dark:text-gray-300 mb-3">Recent Email Campaigns</h4>
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead className="bg-gray-100 dark:bg-gray-700">
                              <tr>
                                <th className="px-3 py-2 text-left">Date</th>
                                <th className="px-3 py-2 text-left">Type</th>
                                <th className="px-3 py-2 text-center">Sent</th>
                                <th className="px-3 py-2 text-center">Opens</th>
                                <th className="px-3 py-2 text-center">Clicks</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y dark:divide-gray-600">
                              {emailAnalytics.recent_sends.slice(0, 5).map((send, idx) => (
                                <tr key={idx} className="hover:bg-muted dark:hover:bg-gray-700">
                                  <td className="px-3 py-2 text-muted-foreground dark:text-gray-400">
                                    {send.sent_at ? new Date(send.sent_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'N/A'}
                                  </td>
                                  <td className="px-3 py-2">
                                    <Badge variant={send.type === 'BreakingNews' ? 'destructive' : send.type === 'WeeklyRoundup' ? 'secondary' : 'default'}>
                                      {send.type}
                                    </Badge>
                                  </td>
                                  <td className="px-3 py-2 text-center">{send.subscribers}</td>
                                  <td className="px-3 py-2 text-center text-emerald-600 font-medium">{send.opens}</td>
                                  <td className="px-3 py-2 text-center text-blue-600 font-medium">{send.clicks}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    <div className="text-center text-xs text-muted-foreground pt-2">
                      <p>Note: Analytics tracking is automatically enabled for all new emails.</p>
                      <p>Open tracking uses a 1x1 invisible pixel. Click tracking redirects through our server.</p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <BarChart3 className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                    <p>Click refresh to load email analytics</p>
                    <p className="text-xs mt-2">Track open rates, click rates, and engagement metrics</p>
                  </div>
                )}
              </CardContent>
            </Card>
        )}

        {activeTab === 'legacy-operations' && (
          <div className="space-y-6">
            <Card className="border-2 border-emerald-200 dark:border-emerald-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                  <Bell className="h-5 w-5" />
                  Send Migration Announcement
                </CardTitle>
                <CardDescription>
                  One-time email to announce the new email strategy to all existing subscribers
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-4 mb-4">
                  <p className="text-sm text-emerald-700 dark:text-emerald-300 mb-2">
                    <strong>Subject:</strong> We&apos;ve made some changes to Cheshire Today 📩
                  </p>
                  <p className="text-sm text-muted-foreground dark:text-gray-400">
                    This will inform all subscribers about the Daily Brief, Weekly Roundup,
                    and Breaking News options. All subscribers will be automatically migrated to The Daily Brief.
                  </p>
                </div>
                <Button
                  onClick={handleSendAnnouncement}
                  disabled={actionLoading === 'announcement'}
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                  data-testid="send-announcement-button"
                >
                  {actionLoading === 'announcement' ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Bell className="h-4 w-4 mr-2" />
                  )}
                  Send Migration Announcement to All Subscribers
                </Button>
              </CardContent>
            </Card>
            <Card className="border-2 border-sky-200 dark:border-sky-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sky-700 dark:text-sky-400">
                  <Mail className="h-5 w-5" />
                  Site Update (Part 1)
                </CardTitle>
                <CardDescription>
                  Broadcast update email (intended for “Day 3” message)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={handleSendSiteUpdatePart1}
                  disabled={actionLoading === 'site-update-part1'}
                  className="w-full bg-sky-600 hover:bg-sky-700"
                >
                  {actionLoading === 'site-update-part1' ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Mail className="h-4 w-4 mr-2" />
                  )}
                  Send Site Update (Part 1) to All Subscribers
                </Button>
              </CardContent>
            </Card>
            <Card className="border-2 border-violet-200 dark:border-violet-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-violet-700 dark:text-violet-400">
                  <Mail className="h-5 w-5" />
                  Site Update (Part 2)
                </CardTitle>
                <CardDescription>
                  Broadcast update email (intended for “Day 7” message)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={handleSendSiteUpdatePart2}
                  disabled={actionLoading === 'site-update-part2'}
                  className="w-full bg-violet-600 hover:bg-violet-700"
                >
                  {actionLoading === 'site-update-part2' ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Mail className="h-4 w-4 mr-2" />
                  )}
                  Send Site Update (Part 2) to All Subscribers
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Analytics Tab Content */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <AdminAnalyticsPanel
              period={analyticsPeriod}
              onPeriodChange={setAnalyticsPeriod}
              loading={analyticsLoading}
              error={analyticsError}
              summary={analyticsSummary}
            />

          </div>
        )}

        {/* Archive Tab Content */}
        {(activeTab === 'archive' || activeTab === 'manual-review') && (
          <div className="space-y-6">
            {/* Article Stats Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-muted-foreground" />
                  Article Storage Statistics
                </CardTitle>
              </CardHeader>
              <CardContent>
                {articleStats ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-green-50 rounded-lg p-4 text-center">
                        <p className="text-2xl font-bold text-green-700">{articleStats.active || 0}</p>
                        <p className="text-sm text-green-600">Active Articles</p>
                      </div>
                      <div className="bg-gray-100 rounded-lg p-4 text-center">
                        <p className="text-2xl font-bold text-muted-foreground">{articleStats.archived || 0}</p>
                        <p className="text-sm text-muted-foreground">Archived</p>
                      </div>
                      <div className="bg-blue-50 rounded-lg p-4 text-center">
                        <p className="text-2xl font-bold text-blue-700">{articleStats.total || 0}</p>
                        <p className="text-sm text-blue-600">Total Stored</p>
                      </div>
                      <div className="bg-purple-50 rounded-lg p-4 text-center">
                        <p className="text-xl font-bold text-purple-700">∞</p>
                        <p className="text-sm text-purple-600">No Limit</p>
                      </div>
                    </div>
                    
                    {articleStats.oldest_date && (
                      <div className="bg-muted rounded-lg p-3">
                        <p className="text-sm text-muted-foreground">
                          <strong>Date Range:</strong> {articleStats.oldest_date?.substring(0, 10)} to {articleStats.newest_date?.substring(0, 10)}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {articleStats.storage_note}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-gray-400" />
                    <p className="text-sm text-muted-foreground mt-2">Loading stats...</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Bulk Archive Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Archive className="h-5 w-5 text-muted-foreground" />
                  Bulk Archive
                </CardTitle>
                <CardDescription>
                  Archive old articles to keep your active list clean
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  <Button
                    variant="outline"
                    onClick={() => handleBulkArchive(7)}
                    disabled={actionLoading === 'bulk-archive'}
                  >
                    {actionLoading === 'bulk-archive' ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Archive 7+ days old
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleBulkArchive(14)}
                    disabled={actionLoading === 'bulk-archive'}
                  >
                    Archive 14+ days old
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleBulkArchive(30)}
                    disabled={actionLoading === 'bulk-archive'}
                  >
                    Archive 30+ days old
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Manual Review Articles List */}
            <Card id="admin-manual-review" ref={manualReviewSectionRef} tabIndex={-1} role="region" aria-labelledby="admin-manual-review-title" className="scroll-mt-4">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle id="admin-manual-review-title">Manual Review Articles</CardTitle>
                    <CardDescription>
                      <span data-testid="manual-review-count">
                        Showing {manualReviewArticles.length} of {manualReviewTotal}
                      </span>
                      {' '}articles withheld from public publication pending editorial review
                    </CardDescription>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (
                          manualReviewArticles.length > 0 &&
                          selectedManualReviewArticles.size === manualReviewArticles.length
                        ) {
                          setSelectedManualReviewArticles(new Set());
                        } else {
                          setSelectedManualReviewArticles(
                            new Set(manualReviewArticles.map(article => article.id))
                          );
                        }
                      }}
                      disabled={manualReviewArticles.length === 0}
                    >
                      {manualReviewArticles.length > 0 &&
                      selectedManualReviewArticles.size === manualReviewArticles.length ? (
                        <>
                          <Square className="h-4 w-4 mr-1" />
                          Deselect loaded
                        </>
                      ) : (
                        <>
                          <CheckSquare className="h-4 w-4 mr-1" />
                          Select loaded
                        </>
                      )}
                    </Button>

                    {selectedManualReviewArticles.size > 0 && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleDeleteSelectedManualReviewArticles}
                        disabled={actionLoading === 'delete-selected-manual-review'}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                      >
                        {actionLoading === 'delete-selected-manual-review' ? (
                          <Loader2 className="h-4 w-4 animate-spin mr-1" />
                        ) : (
                          <Trash2 className="h-4 w-4 mr-1" />
                        )}
                        Archive Selected ({selectedManualReviewArticles.size})
                      </Button>
                    )}

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fetchManualReviewArticles()}
                      disabled={manualReviewInitialLoading || manualReviewLoadMoreLoading}
                      data-testid="manual-review-refresh"
                    >
                      {manualReviewInitialLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <RefreshCw className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {manualReviewInitialLoading && manualReviewArticles.length === 0 ? (
                  <div className="text-center py-6 text-muted-foreground" data-testid="manual-review-initial-loading">
                    <Loader2 className="h-6 w-6 mx-auto mb-2 animate-spin" />
                    <p>Loading Manual Review articles…</p>
                  </div>
                ) : manualReviewInitialError && manualReviewArticles.length === 0 ? (
                  <div className="text-center py-6 text-destructive" data-testid="manual-review-initial-error">
                    <AlertCircle className="h-6 w-6 mx-auto mb-2" />
                    <p>{manualReviewInitialError}</p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-3"
                      onClick={() => fetchManualReviewArticles()}
                      disabled={manualReviewInitialLoading}
                    >
                      Retry
                    </Button>
                  </div>
                ) : manualReviewArticles.length === 0 ? (
                  <div className="text-center py-6 text-muted-foreground">
                    <CheckCircle className="h-10 w-10 mx-auto mb-2 text-green-400" />
                    <p>No live manual-review articles</p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-2 max-h-[360px] overflow-x-hidden overflow-y-auto">
                      {manualReviewArticles.map((article) => (
                      <div
                        key={article.id}
                        data-testid={`manual-review-card-${article.id}`}
                        className={`grid w-full min-w-0 max-w-full items-start gap-3 overflow-hidden p-3 border rounded-lg ${
                          article.image
                            ? 'grid-cols-[auto_5rem_minmax(0,1fr)] sm:grid-cols-[auto_4rem_minmax(0,1fr)]'
                            : 'grid-cols-[auto_minmax(0,1fr)]'
                        } ${
                          selectedManualReviewArticles.has(article.id)
                            ? 'bg-red-50 dark:bg-red-950/20 border-red-300 dark:border-red-800'
                            : 'bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            const nextSelected = new Set(selectedManualReviewArticles);
                            if (nextSelected.has(article.id)) {
                              nextSelected.delete(article.id);
                            } else {
                              nextSelected.add(article.id);
                            }
                            setSelectedManualReviewArticles(nextSelected);
                          }}
                          className="flex-shrink-0 mt-1"
                          aria-label={
                            selectedManualReviewArticles.has(article.id)
                              ? `Deselect ${article.title}`
                              : `Select ${article.title}`
                          }
                        >
                          {selectedManualReviewArticles.has(article.id) ? (
                            <CheckSquare className="h-5 w-5 text-red-600" />
                          ) : (
                            <Square className="h-5 w-5 text-gray-400" />
                          )}
                        </button>

                        {article.image && (
                          <img
                            src={article.image}
                            alt=""
                            data-testid={`manual-review-image-${article.id}`}
                            className="h-16 w-20 shrink-0 object-cover rounded sm:h-12 sm:w-16"
                          />
                        )}
                        <div
                          data-testid={`manual-review-summary-${article.id}`}
                          className="min-w-0"
                        >
                          <h4 className="font-medium text-foreground line-clamp-2">{article.title}</h4>
                          <div className="flex min-w-0 max-w-full flex-wrap gap-2 mt-1 text-xs text-muted-foreground">
                            <span
                              data-testid={`manual-review-category-${article.id}`}
                              className="min-w-0 max-w-full break-words whitespace-normal"
                            >
                              {getCategoryDisplayLabel(article.category, 'Uncategorised')}
                            </span>
                            <span className="shrink-0">•</span>
                            <span
                              data-testid={`manual-review-source-${article.id}`}
                              className="min-w-0 max-w-full break-words whitespace-normal"
                            >
                              {article.source || 'Unknown source'}
                            </span>
                            {getPrimaryLocationLabel(article) && (
                              <>
                                <span className="shrink-0">•</span>
                                <span
                                  data-testid={`manual-review-locality-${article.id}`}
                                  className="min-w-0 max-w-full break-words whitespace-normal"
                                >
                                  {getPrimaryLocationLabel(article)}
                                </span>
                              </>
                            )}
                          </div>
                          <div
                            data-testid={`manual-review-dates-${article.id}`}
                            className="mt-1 flex min-w-0 max-w-full flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground dark:text-gray-400"
                          >
                            <span data-testid={`manual-review-published-date-${article.id}`}>
                              Published: {formatAdminArticleDate([
                                article.publishedDate,
                                article.created_at,
                              ])}
                            </span>
                            <span data-testid={`manual-review-added-date-${article.id}`}>
                              Added to review: {formatAdminArticleDate([
                                article.manual_review_created_at,
                                article.created_at,
                                article.publishedDate,
                              ], true)}
                            </span>
                          </div>
                        </div>
                        <div
                          data-testid={`manual-review-diagnostics-${article.id}`}
                          className={`col-span-full w-full min-w-0 ${
                            article.image ? 'sm:col-start-3' : 'sm:col-start-2'
                          } sm:col-span-1`}
                        >
                          {article.ai_review_risk_level && (
                            <Badge
                              variant="outline"
                              data-testid={`manual-review-risk-badge-${article.id}`}
                              className={`mt-2 min-w-0 max-w-full whitespace-normal break-words text-xs ${
                                article.ai_review_risk_level === 'high'
                                  ? 'border-red-300 text-red-700 bg-red-50'
                                  : article.ai_review_risk_level === 'medium'
                                    ? 'border-amber-300 text-amber-700 bg-amber-50'
                                    : 'border-emerald-300 text-emerald-700 bg-emerald-50'
                              }`}
                            >
                              AI: {article.ai_review_risk_level} · {article.ai_review_recommended_action || 'reviewed'}
                            </Badge>
                          )}
                          {article.ai_review_result?.editor_notes && (
                            <p className="text-xs text-muted-foreground dark:text-gray-400 mt-1 line-clamp-2">
                              ChatGPT: {article.ai_review_result.editor_notes}
                            </p>
                          )}
                          {article.manual_review_reason && (
                            <p className="text-xs text-amber-700 dark:text-amber-300 mt-2 line-clamp-2">
                              {article.manual_review_reason}
                            </p>
                          )}
                          <ManualReviewEditorialMetadata metadata={article.editorial_metadata} />
                        </div>
                        <div
                          data-testid={`manual-review-actions-${article.id}`}
                          className={`col-span-full grid w-full min-w-0 grid-cols-2 gap-2 ${
                            article.image ? 'sm:col-start-3' : 'sm:col-start-2'
                          } sm:col-span-1 sm:flex sm:flex-wrap`}
                        >
                            {article.source_url && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => window.open(article.source_url, '_blank')}
                                className="min-h-11 w-full justify-center sm:min-h-0 sm:w-auto"
                              >
                                Source
                              </Button>
                            )}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditArticle(article, 'manual_review')}
                              data-testid={`edit-manual-review-${article.id}`}
                              className="min-h-11 w-full justify-center sm:min-h-0 sm:w-auto"
                            >
                              Edit
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenAIRewriteDraft(article)}
                              disabled={actionLoading === "openai-rewrite-" + (article._id || article.id)}
                              data-testid={`openai-draft-manual-review-${article.id}`}
                              className="col-span-2 min-h-11 w-full justify-center text-purple-600 hover:text-purple-700 hover:bg-purple-50 border-purple-200 sm:col-span-1 sm:min-h-0 sm:w-auto"
                              title="Rewrite with OpenAI and open draft editor"
                            >
                              {actionLoading === "openai-rewrite-" + (article._id || article.id) ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <AlertCircle className="h-4 w-4" />
                              )}
                              <span className="ml-1">Create OpenAI Draft</span>
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleArchiveArticle(article.id)}
                              className="min-h-11 w-full justify-center sm:min-h-0 sm:w-auto"
                            >
                              Archive
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={async () => {
                                const confirmed = await showConfirmation({
                                  title: 'Archive Manual Review Article',
                                  description: `Archive "${article.title}"? It will remain available in the archive and shared links will be preserved.`,
                                  variant: 'destructive',
                                  confirmText: 'Archive Article',
                                  cancelText: 'Cancel'
                                });
                                if (confirmed) {
                                  handleDeleteArticle(article.id);
                                }
                              }}
                              disabled={actionLoading === `delete-article-${article.id}`}
                              className="min-h-11 w-full justify-center text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 sm:min-h-0 sm:w-auto"
                            >
                              {actionLoading === `delete-article-${article.id}` ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Archive className="h-4 w-4" />
                              )}
                            </Button>
                        </div>
                      </div>
                      ))}
                    </div>
                    {manualReviewLoadMoreError && (
                      <div
                        className="mt-3 flex flex-col items-center gap-2 text-center text-sm text-red-700 dark:text-red-300 sm:flex-row sm:justify-center"
                        data-testid="manual-review-load-more-error"
                      >
                        <span>{manualReviewLoadMoreError}</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleLoadMoreManualReview}
                          disabled={manualReviewLoadMoreLoading}
                        >
                          Retry
                        </Button>
                      </div>
                    )}
                    {manualReviewArticles.length < manualReviewTotal && !manualReviewLoadMoreError && (
                      <div className="pt-4 text-center" data-testid="manual-review-load-more-container">
                        <Button
                          variant="outline"
                          onClick={handleLoadMoreManualReview}
                          disabled={manualReviewLoadMoreLoading}
                          className="min-h-11 w-full sm:w-auto"
                          data-testid="manual-review-load-more"
                        >
                          {manualReviewLoadMoreLoading ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin mr-2" />
                              Loading…
                            </>
                          ) : (
                            <>
                              <ChevronDown className="h-4 w-4 mr-2" />
                              Load 100 more
                            </>
                          )}
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>

            {/* Archived Articles List */}
            <Card>
              <CardHeader>
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <CardTitle>Article Archive</CardTitle>
                      <CardDescription>
                        {archivedArticleTotal} matching article{archivedArticleTotal === 1 ? '' : 's'} in archive
                        {archivedArticleSearch.trim() ? ` for "${archivedArticleSearch.trim()}"` : ''}
                      </CardDescription>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fetchArchivedArticles()}
                      disabled={archivedArticlesLoading}
                    >
                      {archivedArticlesLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <RefreshCw className="h-4 w-4" />
                      )}
                    </Button>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        value={archivedArticleSearch}
                        onChange={(event) => setArchivedArticleSearch(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') {
                            fetchArchivedArticles(archivedArticleSearch);
                          }
                        }}
                        placeholder="Search archive by title, article ID, source or URL"
                        className="pl-9"
                      />
                    </div>

                    <Button
                      type="button"
                      onClick={() => fetchArchivedArticles(archivedArticleSearch)}
                      disabled={archivedArticlesLoading}
                    >
                      {archivedArticlesLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <Search className="h-4 w-4 mr-2" />
                      )}
                      Search
                    </Button>

                    {archivedArticleSearch.trim() && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setArchivedArticleSearch('');
                          fetchArchivedArticles('');
                        }}
                        disabled={archivedArticlesLoading}
                      >
                        Clear
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {archivedArticlesLoading ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Loader2 className="h-8 w-8 mx-auto mb-3 animate-spin text-gray-400" />
                    <p>Loading archived articles...</p>
                  </div>
                ) : archivedArticles.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Archive className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                    <p>
                      {archivedArticleSearch.trim()
                        ? 'No archived articles matched your search'
                        : 'No archived articles'}
                    </p>
                    <p className="text-sm mt-1">
                      {archivedArticleSearch.trim()
                        ? 'Try part of the headline, article ID, publisher or source URL'
                        : 'Use bulk archive to move old articles here'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[400px] overflow-y-auto">
                    {archivedArticles.map((article) => (
                      <div 
                        key={article._id || article.id} 
                        className="flex items-center gap-3 p-3 bg-muted dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                        onClick={() => window.open(buildArticleUrl(article), '_blank')}
                        title="Click to view article"
                      >
                        {article.image && (
                          <img 
                            src={article.image} 
                            alt="" 
                            className="w-12 h-12 object-cover rounded"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-muted-foreground dark:text-gray-300 truncate text-sm">{article.title}</p>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            {article.archive_reason === 'needs_manual_review' && (
                              <Badge variant="destructive" className="text-xs">Needs manual review</Badge>
                            )}
                            <Badge variant="secondary" className="text-xs">{getCategoryDisplayLabel(article.category)}</Badge>
                            <span className="text-xs text-gray-400">{article.publishedDate?.substring(0, 10)}</span>
                            {article.archive_reason && article.archive_reason !== 'needs_manual_review' && (
                              <span className="text-xs text-gray-400">• {article.archive_reason}</span>
                            )}
                          </div>
                          {article.archive_reason === 'needs_manual_review' && (
                            <div className="mt-1 text-xs text-red-600 dark:text-red-400 line-clamp-2">
                              Triggered by: {(article.manual_review_hits || []).join(', ') || 'AI rewrite risk phrase'}
                            </div>
                          )}
                        </div>
                        {article.archive_reason === 'needs_manual_review' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => { e.stopPropagation(); handleEditArticle(article, 'archive'); }}
                            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                            title="Edit manual review article"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenAIRewriteDraft(article);
                          }}
                          disabled={actionLoading === "openai-rewrite-" + (article._id || article.id)}
                          className="text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                          title="Rewrite with OpenAI and open draft editor"
                        >
                          {actionLoading === "openai-rewrite-" + (article._id || article.id) ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <AlertCircle className="h-4 w-4" />
                          )}
                          <span className="ml-1">Create OpenAI Draft</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => { e.stopPropagation(); handleAIReviewArticle(article._id || article.id); }}
                          disabled={actionLoading === "ai-review-" + (article._id || article.id)}
                          className="text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                          title="Run saved ChatGPT risk review"
                        >
                          {actionLoading === "ai-review-" + (article._id || article.id) ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <AlertCircle className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => { e.stopPropagation(); handleUnarchiveArticle(article._id || article.id); }}
                          disabled={actionLoading === `unarchive-${article.id}`}
                          className="text-green-600 hover:text-green-700 hover:bg-green-50"
                          title="Restore article"
                        >
                          {actionLoading === `unarchive-${article.id}` ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <RotateCcw className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Affiliates Tab */}
        {activeTab === 'affiliates' && (
          <div className="space-y-6">
            {/* Header Card */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <ShoppingBag className="h-5 w-5 text-amber-600" />
                      Amazon Affiliate Products
                    </CardTitle>
                    <CardDescription>
                      Manage affiliate products displayed on your site. Products appear in article sidebars and end-of-article sections.
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={fetchAffiliateProducts}
                    >
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                    <Button 
                      onClick={handleAddAffiliate}
                      className="bg-amber-600 hover:bg-amber-700"
                      data-testid="add-affiliate-button"
                    >
                      <PlusCircle className="h-4 w-4 mr-2" />
                      Add Product
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-amber-50 p-4 rounded-lg mb-4">
                  <div className="flex items-start gap-3">
                    <PoundSterling className="h-5 w-5 text-amber-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-amber-800">Amazon Associate ID: cheshiretoday-21</p>
                      <p className="text-sm text-amber-700 mt-1">
                        Products you add here will automatically use your affiliate tag. Add products by pasting any Amazon.co.uk product or search URL.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-green-50 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-green-700">{affiliateProducts.filter(p => p.active !== false).length}</p>
                    <p className="text-sm text-green-600">Active Products</p>
                  </div>
                  <div className="bg-gray-100 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-muted-foreground">{affiliateProducts.filter(p => p.active === false).length}</p>
                    <p className="text-sm text-muted-foreground">Inactive</p>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-blue-700">{affiliateCategories.length}</p>
                    <p className="text-sm text-blue-600">Categories</p>
                  </div>
                  <div className="bg-amber-50 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-amber-700">{affiliateProducts.length}</p>
                    <p className="text-sm text-amber-600">Total Products</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Products List */}
            <Card>
              <CardHeader>
                <CardTitle>All Products</CardTitle>
                <CardDescription>
                  {affiliateProducts.length} products • Click to edit
                </CardDescription>
              </CardHeader>
              <CardContent>
                {affiliateProducts.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <ShoppingBag className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                    <p className="font-medium">No affiliate products yet</p>
                    <p className="text-sm mt-1">Click &quot;Add Product&quot; to create your first Amazon affiliate link</p>
                    <Button 
                      onClick={handleAddAffiliate}
                      className="mt-4 bg-amber-600 hover:bg-amber-700"
                    >
                      <PlusCircle className="h-4 w-4 mr-2" />
                      Add Your First Product
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[500px] overflow-y-auto">
                    {affiliateProducts.map((product) => (
                      <div 
                        key={product.id} 
                        className={`flex items-center gap-4 p-4 rounded-lg border transition-colors ${
                          product.active !== false 
                            ? 'bg-card border-gray-200 hover:bg-muted' 
                            : 'bg-muted border-gray-200 opacity-60'
                        }`}
                        data-testid={`affiliate-row-${product.id}`}
                      >
                        {/* Product Image */}
                        <div className="relative flex-shrink-0">
                          <img 
                            src={product.image} 
                            alt={product.name}
                            className="w-16 h-16 object-cover rounded-lg border"
                            onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1557821552-17105176677c?w=200'; }}
                          />
                          {product.active === false && (
                            <div className="absolute inset-0 bg-muted0/50 rounded-lg flex items-center justify-center">
                              <span className="text-white text-xs font-medium">OFF</span>
                            </div>
                          )}
                        </div>

                        {/* Product Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium text-foreground truncate">{product.name}</h4>
                            {product.active !== false && (
                              <Badge className="bg-green-100 text-green-700 text-xs">Active</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-lg font-bold text-amber-600">{product.price}</span>
                            <Badge variant="secondary" className="text-xs">{product.category}</Badge>
                            <div className="flex items-center gap-0.5">
                              <Star className="h-3 w-3 text-yellow-400 fill-yellow-400" />
                              <span className="text-xs text-muted-foreground">{product.rating}</span>
                            </div>
                          </div>
                          <a 
                            href={product.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 hover:underline flex items-center gap-1 mt-1"
                          >
                            <ExternalLink className="h-3 w-3" />
                            View on Amazon
                          </a>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleToggleAffiliateActive(product)}
                            disabled={actionLoading === `toggle-affiliate-${product.id}`}
                            className={product.active !== false 
                              ? "text-muted-foreground hover:text-muted-foreground" 
                              : "text-green-600 hover:text-green-700"
                            }
                            title={product.active !== false ? "Deactivate" : "Activate"}
                          >
                            {actionLoading === `toggle-affiliate-${product.id}` ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : product.active !== false ? (
                              <X className="h-4 w-4" />
                            ) : (
                              <Check className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditAffiliate(product)}
                            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-200"
                            title="Edit product"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteAffiliate(product.id)}
                            disabled={actionLoading === `delete-affiliate-${product.id}`}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                            title="Delete product"
                          >
                            {actionLoading === `delete-affiliate-${product.id}` ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Instructions Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <LinkIcon className="h-5 w-5 text-muted-foreground" />
                  How It Works
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm text-muted-foreground">
                  <div className="flex gap-3">
                    <span className="bg-amber-100 text-amber-700 rounded-full w-6 h-6 flex items-center justify-center font-medium flex-shrink-0">1</span>
                    <p>Find a product on Amazon.co.uk you want to promote</p>
                  </div>
                  <div className="flex gap-3">
                    <span className="bg-amber-100 text-amber-700 rounded-full w-6 h-6 flex items-center justify-center font-medium flex-shrink-0">2</span>
                    <p>Click &quot;Add Product&quot; and paste the Amazon URL (product page or search page)</p>
                  </div>
                  <div className="flex gap-3">
                    <span className="bg-amber-100 text-amber-700 rounded-full w-6 h-6 flex items-center justify-center font-medium flex-shrink-0">3</span>
                    <p>Add a name, price, and image URL. Select a category to show with matching articles</p>
                  </div>
                  <div className="flex gap-3">
                    <span className="bg-amber-100 text-amber-700 rounded-full w-6 h-6 flex items-center justify-center font-medium flex-shrink-0">4</span>
                    <p>Products automatically display in sidebars and article footers with your affiliate tag</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'advertising' && (
          <div className="space-y-6">
            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PoundSterling className="h-5 w-5 text-amber-600" />
                  Advertising Leads
                </CardTitle>
                <CardDescription>
                  Enquiries submitted through the /advertise page. Contact businesses from news@cheshiretoday.co.uk, then create sponsored placements after payment and review.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/20 p-4 text-sm text-gray-700 dark:text-gray-300">
                  <p className="font-bold text-gray-900 dark:text-white">After a lead converts</p>
                  <p className="mt-1">
                    Confirm payment, collect the advert title/message/link/image, review it for suitability, then create a sponsored placement. Active placements can appear in available homepage and article sponsored slots, including desktop and mobile placements.
                  </p>
                </div>

                <div id="create-sponsored-placement" className="mb-6 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-4">
                  <h3 className="font-bold text-gray-900 dark:text-white mb-1">{editingSponsoredPlacementSlug ? "Edit Sponsored Placement" : "Create Sponsored Placement"}</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {editingSponsoredPlacementSlug ? `Editing ${editingSponsoredPlacementSlug}. Save updates this existing advert without creating a duplicate.` : "Create a paid advert after payment and review. New sponsored placements run for 30 days automatically. Choose article or homepage slots below, including desktop + mobile pairs."}
                  </p>

                  <form onSubmit={saveSponsoredPlacement} className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs">Placement</Label>
                      <select
                        value={sponsoredPlacementForm.placement}
                        onChange={(e) => setSponsoredPlacementForm(prev => ({ ...prev, placement: e.target.value }))}
                        className="w-full p-3 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
                      >
                        <option value="article_both">Desktop + mobile article slots</option>
                        <option value="homepage_both">Desktop + mobile homepage slots</option>
                        <option value="article_sidebar">Desktop article sidebar only</option>
                        <option value="article_mobile">Mobile in-article card only</option>
                        <option value="homepage_sidebar">Desktop homepage sidebar only</option>
                        <option value="homepage_mobile">Mobile homepage card only</option>
                      </select>
                    </div>

                    <div>
                      <Label className="text-xs">Package</Label>
                      <select
                        value={sponsoredPlacementForm.package_tier}
                        onChange={(e) => setSponsoredPlacementForm(prev => ({ ...prev, package_tier: e.target.value }))}
                        className="w-full p-3 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
                      >
                        <option value="Local Starter">Local Starter — standard rotation</option>
                        <option value="Local Featured">Local Featured — stronger rotation</option>
                        <option value="Local Partner">Local Partner — priority rotation</option>
                      </select>
                    </div>

                    <div>
                      <Label className="text-xs">Sponsor / business name</Label>
                      <Input
                        value={sponsoredPlacementForm.sponsor_name}
                        onChange={(e) => setSponsoredPlacementForm(prev => ({ ...prev, sponsor_name: e.target.value }))}
                        placeholder="Business name"
                      />
                    </div>

                    <div>
                      <Label className="text-xs">Target URL</Label>
                      <Input
                        value={sponsoredPlacementForm.target_url}
                        onChange={(e) => setSponsoredPlacementForm(prev => ({ ...prev, target_url: e.target.value }))}
                        placeholder="https://example.com"
                      />
                    </div>

                    <div>
                      <Label className="text-xs">Advert title</Label>
                      <Input
                        value={sponsoredPlacementForm.title}
                        onChange={(e) => setSponsoredPlacementForm(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="Advert headline"
                      />
                    </div>

                    <div>
                      <Label className="text-xs">CTA text</Label>
                      <Input
                        value={sponsoredPlacementForm.cta_text}
                        onChange={(e) => setSponsoredPlacementForm(prev => ({ ...prev, cta_text: e.target.value }))}
                        placeholder="Learn more"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <Label className="text-xs">Image URL optional</Label>
                      <Input
                        value={sponsoredPlacementForm.image_url}
                        onChange={(e) => setSponsoredPlacementForm(prev => ({ ...prev, image_url: e.target.value }))}
                        placeholder="https://example.com/image.jpg"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <Label className="text-xs">Advert message</Label>
                      <Textarea
                        value={sponsoredPlacementForm.description}
                        onChange={(e) => setSponsoredPlacementForm(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Short sponsored message shown on the advert card"
                      />
                    </div>

                    <div className="md:col-span-2 flex flex-col sm:flex-row justify-end gap-2">
                      {editingSponsoredPlacementSlug && (
                        <Button type="button" variant="outline" onClick={cancelSponsoredPlacementEdit}>
                          Cancel edit
                        </Button>
                      )}
                      <Button type="submit" className="bg-amber-600 hover:bg-amber-700 text-white">
                        {editingSponsoredPlacementSlug ? "Save advert changes" : "Create sponsored placement"}
                      </Button>
                    </div>
                  </form>
                </div>

                <div className="mb-6 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-4">
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white">Live Sponsored Placements</h3>
                      <p className="text-sm text-muted-foreground">Paid adverts available to display in sponsored slots. Expired placements are listed here but will not show publicly.</p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={exportSponsoredPlacementsCsv}
                        disabled={sponsoredPlacements.length === 0}
                      >
                        Export CSV
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={fetchSponsoredPlacements}
                        disabled={sponsoredPlacementsLoading}
                      >
                        {sponsoredPlacementsLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
                        Refresh
                      </Button>
                    </div>
                  </div>

                  <div className="mb-4 grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                    <div className="rounded bg-muted/40 px-3 py-3">
                      <div className="text-muted-foreground">Active campaigns</div>
                      <div className="text-lg font-bold text-foreground">{sponsoredPlacementReport.active}</div>
                    </div>
                    <div className="rounded bg-muted/40 px-3 py-3">
                      <div className="text-muted-foreground">Impressions</div>
                      <div className="text-lg font-bold text-foreground">{sponsoredPlacementReport.impressions}</div>
                    </div>
                    <div className="rounded bg-muted/40 px-3 py-3">
                      <div className="text-muted-foreground">Clicks</div>
                      <div className="text-lg font-bold text-foreground">{sponsoredPlacementReport.clicks}</div>
                    </div>
                    <div className="rounded bg-muted/40 px-3 py-3">
                      <div className="text-muted-foreground">Average CTR</div>
                      <div className="text-lg font-bold text-foreground">{sponsoredPlacementReport.ctr}%</div>
                    </div>
                  </div>

                  {sponsoredPlacementsLoading ? (
                    <div className="flex items-center justify-center py-6">
                      <Loader2 className="h-5 w-5 animate-spin text-amber-600" />
                    </div>
                  ) : sponsoredPlacements.length === 0 ? (
                    <p className="rounded border border-dashed border-gray-300 dark:border-gray-700 p-4 text-sm text-muted-foreground">
                      No sponsored placements are loaded. Advertising packages start at £15 per 30 days.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {sponsoredPlacements.map((placement) => {
                        const impressions = Number(placement.impression_count || 0);
                        const clicks = Number(placement.click_count || 0);
                        const ctr = impressions > 0 ? ((clicks / impressions) * 100).toFixed(2) : "0.00";
                        const placementLabel = (
                          placement.placement === "homepage_sidebar" ? "Homepage desktop"
                          : placement.placement === "homepage_mobile" ? "Homepage mobile"
                          : placement.placement === "article_sidebar" ? "Article desktop"
                          : placement.placement === "article_mobile" ? "Article mobile"
                          : placement.placement
                        );
                        const statusVariant = (!placement.active || (placement.ends_at && Date.parse(placement.ends_at) < Date.now())) ? "secondary" : "default";
                        const statusLabel = placement.ends_at && Date.parse(placement.ends_at) < Date.now() ? "expired" : placement.active ? "active" : "inactive";

                        return (
                          <div key={placement.slug || placement.id} className="rounded border border-gray-200 dark:border-gray-700 p-3">
                            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="font-bold text-gray-900 dark:text-white">{placement.title}</p>
                                  <Badge variant={statusVariant}>{statusLabel}</Badge>
                                  <Badge variant="outline">{placementLabel}</Badge>
                                  {placement.package_tier && <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">{placement.package_tier}</Badge>}
                                </div>
                                <p className="mt-1 text-sm text-muted-foreground break-all">{placement.sponsor_name} · {placement.target_url}</p>
                                {placement.description && <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">{placement.description}</p>}

                                <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                                  <div className="rounded bg-muted/40 px-2 py-2">
                                    <div className="text-muted-foreground">Impressions</div>
                                    <div className="font-semibold text-foreground">{impressions}</div>
                                  </div>
                                  <div className="rounded bg-muted/40 px-2 py-2">
                                    <div className="text-muted-foreground">Clicks</div>
                                    <div className="font-semibold text-foreground">{clicks}</div>
                                  </div>
                                  <div className="rounded bg-muted/40 px-2 py-2">
                                    <div className="text-muted-foreground">CTR</div>
                                    <div className="font-semibold text-foreground">{ctr}%</div>
                                  </div>
                                  <div className="rounded bg-muted/40 px-2 py-2">
                                    <div className="text-muted-foreground">Campaign</div>
                                    <div className="font-semibold text-foreground truncate">{placement.campaign_id || "—"}</div>
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-col items-start md:items-end gap-2 text-xs text-muted-foreground shrink-0">
                                <div>Weight: {placement.rotation_weight || "auto"}</div>
                                <div>Priority: {placement.priority || 0}</div>
                                {placement.starts_at && (
                                  <div>Starts: {new Date(placement.starts_at).toLocaleDateString("en-GB")}</div>
                                )}
                                {placement.ends_at && (
                                  <div>Expires: {new Date(placement.ends_at).toLocaleDateString("en-GB")}</div>
                                )}
                                <div className="flex flex-col gap-2 mt-1 w-full md:w-auto">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => editSponsoredPlacement(placement)}
                                  >
                                    Edit advert
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => deleteSponsoredPlacement(placement.slug)}
                                  >
                                    Delete advert
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="mb-4 rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/20 p-4 text-sm text-gray-700 dark:text-gray-300">
                  <p className="font-bold text-gray-900 dark:text-white">Business Spotlight workflow</p>
                  <p className="mt-1">
                    Local Partner enquiries are treated as Business Spotlight leads. When a paid Local Partner lead is ready, “Create advert from lead” pre-fills the sponsored placement form with homepage desktop + mobile slots.
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="text-sm text-muted-foreground">
                    {advertiserLeads.length} lead{advertiserLeads.length === 1 ? "" : "s"} loaded
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={fetchAdvertiserLeads}
                    disabled={advertiserLeadsLoading}
                  >
                    {advertiserLeadsLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
                    Refresh
                  </Button>
                </div>

                {advertiserLeadsLoading ? (
                  <div className="flex items-center justify-center py-10">
                    <Loader2 className="h-6 w-6 animate-spin text-amber-600" />
                  </div>
                ) : advertiserLeads.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-gray-300 dark:border-gray-700 p-8 text-center">
                    <p className="font-semibold text-gray-900 dark:text-white">No advertising leads yet</p>
                    <p className="mt-2 text-sm text-muted-foreground">
                      New enquiries from the Advertise page will appear here after businesses submit the form.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {advertiserLeads.map((lead) => (
                      <div key={lead.id} className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-4">
                        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-bold text-gray-900 dark:text-white">
                                {lead.business || lead.name || "Advertising enquiry"}
                              </h3>
                              <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
                                {lead.tier || "Package not selected"}
                              </Badge>
                              {/partner/i.test(String(lead.tier || lead.package_tier || "")) && (
                                <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
                                  Business Spotlight
                                </Badge>
                              )}
                              <Badge variant="outline">
                                {lead.status === "payment_pending" ? "checkout started, not paid" : lead.status === "paid_pending_review" ? "paid — needs review" : lead.status === "advert_live" ? "advert live" : lead.status === "renewal_due" ? "renewal due" : lead.status === "expired" ? "expired" : lead.status || "new"}
                              </Badge>
                            </div>
                            <p className="mt-1 text-sm text-muted-foreground">
                              {lead.name} · {lead.email}
                            </p>
                            {(lead.phone || lead.website || lead.target_area) && (
                              <p className="mt-1 text-sm text-muted-foreground">
                                {lead.phone ? `Phone: ${lead.phone} · ` : ""}
                                {lead.website ? `Website: ${lead.website} · ` : ""}
                                {lead.target_area ? `Area: ${lead.target_area}` : ""}
                              </p>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground md:text-right">
                            <div>{lead.package_price || ""}</div>
                            <div>{lead.created_at ? new Date(lead.created_at).toLocaleString("en-GB") : ""}</div>
                          </div>
                        </div>

                        {lead.message && (
                          <p className="mt-3 text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                            {lead.message}
                          </p>
                        )}

                        {lead.status === "payment_pending" && (
                          <div className="mt-3 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/20 p-3 text-sm text-amber-800 dark:text-amber-200">
                            <strong>Checkout started but not paid.</strong> Follow up if this is a real advertiser, or archive the lead if it was a test or abandoned checkout.
                          </div>
                        )}

                        <div className="mt-3 flex flex-wrap gap-2">
                          {lead.email && (
                            <a
                              href={buildAdvertiserLeadMailto(lead)}
                              className="inline-flex items-center rounded-md bg-amber-600 hover:bg-amber-700 text-white px-3 py-2 text-sm font-semibold"
                            >
                              Email advertiser
                            </a>
                          )}
                          {lead.website && (
                            <a
                              href={lead.website.startsWith("http") ? lead.website : `https://${lead.website}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center rounded-md border border-gray-300 dark:border-gray-700 px-3 py-2 text-sm font-semibold"
                            >
                              Open website
                            </a>
                          )}
                          {(lead.status === "paid_pending_review" || lead.payment_status === "paid") && (
                            <Button
                              size="sm"
                              className="bg-emerald-600 hover:bg-emerald-700 text-white"
                              onClick={() => prepareSponsoredPlacementFromLead(lead)}
                            >
                              Create advert from lead
                            </Button>
                          )}
                          <Button size="sm" variant="outline" onClick={() => updateAdvertiserLeadStatus(lead.id, "contacted")}>
                            Mark contacted
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => updateAdvertiserLeadStatus(lead.id, "converted")}>
                            Mark converted
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => updateAdvertiserLeadStatus(lead.id, "advert_live")}>
                            Mark advert live
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => updateAdvertiserLeadStatus(lead.id, "renewal_due")}>
                            Renewal due
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => updateAdvertiserLeadStatus(lead.id, "expired")}>
                            Mark expired
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => updateAdvertiserLeadStatus(lead.id, "declined")}>
                            Decline
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => updateAdvertiserLeadStatus(lead.id, "archived")}>
                            Archive
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              if (window.confirm("Delete this advertising lead permanently?")) {
                                deleteAdvertiserLead(lead.id);
                              }
                            }}
                          >
                            Delete lead
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Jobs Tab Content */}
        {activeTab === 'jobs' && (
          <div className="space-y-6">
            {/* Header Card */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Briefcase className="h-5 w-5 text-blue-600" />
                      Job Board Management
                    </CardTitle>
                    <CardDescription>
                      Manage job listings for the Cheshire Jobs board. Active jobs appear on the public /jobs page.
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fetchAllData()}
                    >
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                    <Button 
                      onClick={() => setShowAddJob(true)}
                      className="bg-blue-600 hover:bg-blue-700"
                      data-testid="add-job-button"
                    >
                      <PlusCircle className="h-4 w-4 mr-2" />
                      Add Job
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                  <div className="bg-orange-50 dark:bg-orange-900/30 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-orange-700 dark:text-orange-400">{jobs.filter(j => j.status === 'pending').length}</p>
                    <p className="text-sm text-orange-600 dark:text-orange-500">Pending Review</p>
                  </div>
                  <div className="bg-green-50 dark:bg-green-900/30 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-green-700 dark:text-green-400">{jobs.filter(j => j.active !== false && j.status !== 'pending').length}</p>
                    <p className="text-sm text-green-600 dark:text-green-500">Active Jobs</p>
                  </div>
                  <div className="bg-yellow-50 dark:bg-yellow-900/30 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-yellow-700 dark:text-yellow-400">{jobs.filter(j => j.featured).length}</p>
                    <p className="text-sm text-yellow-600 dark:text-yellow-500">Featured</p>
                  </div>
                  <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-muted-foreground dark:text-gray-300">{jobs.filter(j => j.active === false && j.status !== 'pending').length}</p>
                    <p className="text-sm text-muted-foreground dark:text-gray-400">Inactive</p>
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">{jobs.length}</p>
                    <p className="text-sm text-blue-600 dark:text-blue-500">Total Jobs</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Pending Submissions Alert */}
            {jobs.filter(j => j.status === 'pending').length > 0 && (
              <Card className="border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-900/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-orange-700 dark:text-orange-400">
                    <AlertCircle className="h-5 w-5" />
                    Pending Job Submissions ({jobs.filter(j => j.status === 'pending').length})
                  </CardTitle>
                  <CardDescription className="text-orange-600 dark:text-orange-500">
                    These jobs were submitted through the public form and need your approval
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {jobs.filter(j => j.status === 'pending').map((job) => (
                      <div 
                        key={job.id} 
                        className="flex items-center gap-4 p-4 rounded-lg border border-orange-200 dark:border-orange-800 bg-card dark:bg-gray-800"
                        data-testid={`pending-job-${job.id}`}
                      >
                        <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center text-white font-bold text-lg">
                          {job.company.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-foreground dark:text-white">{job.title}</h4>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground dark:text-gray-400">
                            <Building2 className="h-3 w-3" />
                            {job.company}
                            <span className="mx-1">•</span>
                            <MapPin className="h-3 w-3" />
                            {job.location}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            Submitted by: {job.contact_name} ({job.contact_email})
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                            onClick={async () => {
                              try {
                                const response = await fetch(`${getApiUrl()}/api/admin/jobs/${job.id}/approve`, {
                                  method: 'POST',
                                  headers: getAuthHeaders()
                                });
                                const data = await response.json();
                                if (data.success) {
                                  toast({ 
                                    title: "✅ Approved", 
                                    description: data.email_sent ? `Approval email sent to ${job.contact_email}` : `Job is now live`
                                  });
                                  fetchAllData();
                                }
                              } catch (error) {
                                toast({ title: "Error", description: "Failed to approve", variant: "destructive" });
                              }
                            }}
                            data-testid={`approve-job-${job.id}`}
                          >
                            <Check className="h-4 w-4 mr-1" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 hover:text-red-700 border-red-300"
                            onClick={async () => {
                              const reason = window.prompt('Rejection reason (optional - will be sent to employer):');
                              if (reason === null) return; // User cancelled
                              try {
                                const response = await fetch(`${getApiUrl()}/api/admin/jobs/${job.id}/reject`, {
                                  method: 'POST',
                                  headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ reason: reason || null })
                                });
                                const data = await response.json();
                                if (data.success) {
                                  toast({ 
                                    title: "Rejected", 
                                    description: data.email_sent ? `Rejection email sent to ${job.contact_email}` : `Job rejected`
                                  });
                                  fetchAllData();
                                }
                              } catch (error) {
                                toast({ title: "Error", description: "Failed to reject", variant: "destructive" });
                              }
                            }}
                            data-testid={`reject-job-${job.id}`}
                          >
                            <X className="h-4 w-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Jobs List */}
            <Card>
              <CardHeader>
                <CardTitle>All Job Listings</CardTitle>
                <CardDescription>
                  {jobs.filter(j => j.status !== 'pending').length} approved jobs • Click icons to manage
                </CardDescription>
              </CardHeader>
              <CardContent>
                {jobs.filter(j => j.status !== 'pending').length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Briefcase className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                    <p className="font-medium">No job listings yet</p>
                    <p className="text-sm mt-1">Click &quot;Add Job&quot; to create your first job posting</p>
                    <Button 
                      onClick={() => setShowAddJob(true)}
                      className="mt-4 bg-blue-600 hover:bg-blue-700"
                    >
                      <PlusCircle className="h-4 w-4 mr-2" />
                      Add Your First Job
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[600px] overflow-y-auto">
                    {jobs.filter(j => j.status !== 'pending').map((job) => (
                      <div 
                        key={job.id} 
                        className={`flex items-center gap-4 p-4 rounded-lg border transition-colors ${
                          job.active !== false 
                            ? 'bg-card dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-muted dark:hover:bg-gray-700' 
                            : 'bg-muted dark:bg-gray-900 border-gray-200 dark:border-gray-700 opacity-60'
                        }`}
                        data-testid={`job-row-${job.id}`}
                      >
                        {/* Job Icon */}
                        <div className={`relative flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold text-lg ${
                          job.featured ? 'bg-gradient-to-br from-yellow-500 to-amber-600' : 'bg-gradient-to-br from-blue-500 to-indigo-600'
                        }`}>
                          {job.company.charAt(0)}
                          {job.featured && (
                            <Star className="absolute -top-1 -right-1 h-4 w-4 text-yellow-400 fill-yellow-400" />
                          )}
                        </div>

                        {/* Job Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-medium text-foreground dark:text-white truncate">{job.title}</h4>
                            {job.active !== false && (
                              <Badge className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 text-xs">Active</Badge>
                            )}
                            {job.featured && (
                              <Badge className="bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300 text-xs">Featured</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-3 mt-1 flex-wrap">
                            <span className="text-sm text-muted-foreground dark:text-gray-400 flex items-center gap-1">
                              <Building2 className="h-3 w-3" />
                              {job.company}
                            </span>
                            <span className="text-sm text-muted-foreground dark:text-gray-400 flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {job.location}
                            </span>
                            <Badge variant="secondary" className="text-xs">{job.job_type}</Badge>
                            {job.salary && (
                              <span className="text-sm font-medium text-green-600 dark:text-green-400">{job.salary}</span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground dark:text-gray-400 mt-1">
                            {job.category} • Posted {formatDate(job.created_at)}
                          </p>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleToggleJobFeatured(job.id)}
                            className={job.featured 
                              ? "text-yellow-600 hover:text-yellow-700 border-yellow-300" 
                              : "text-muted-foreground hover:text-yellow-600"
                            }
                            title={job.featured ? "Remove Featured" : "Make Featured"}
                          >
                            <Star className={`h-4 w-4 ${job.featured ? 'fill-yellow-400' : ''}`} />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleToggleJobActive(job.id)}
                            className={job.active !== false 
                              ? "text-muted-foreground hover:text-muted-foreground" 
                              : "text-green-600 hover:text-green-700"
                            }
                            title={job.active !== false ? "Deactivate" : "Activate"}
                          >
                            {job.active !== false ? <X className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setJobForm({
                                title: job.title || '',
                                company: job.company || '',
                                location: job.location || 'Macclesfield',
                                job_type: job.job_type || 'Full-time',
                                salary: job.salary || '',
                                description: job.description || '',
                                requirements: job.requirements || '',
                                category: job.category || 'Other',
                                apply_url: job.apply_url || '',
                                apply_email: job.apply_email || ''
                              });
                              setEditingJob(job);
                              setShowAddJob(true);
                            }}
                            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-200"
                            title="Edit job"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteJob(job.id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                            title="Delete job"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Tips Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <LinkIcon className="h-5 w-5 text-muted-foreground" />
                  Tips for Job Listings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm text-muted-foreground dark:text-gray-400">
                  <div className="flex gap-3">
                    <span className="bg-blue-100 text-blue-700 rounded-full w-6 h-6 flex items-center justify-center font-medium flex-shrink-0">1</span>
                    <p>Featured jobs appear at the top of the job board with special highlighting</p>
                  </div>
                  <div className="flex gap-3">
                    <span className="bg-blue-100 text-blue-700 rounded-full w-6 h-6 flex items-center justify-center font-medium flex-shrink-0">2</span>
                    <p>Include salary information when possible - it increases applications by 30%</p>
                  </div>
                  <div className="flex gap-3">
                    <span className="bg-blue-100 text-blue-700 rounded-full w-6 h-6 flex items-center justify-center font-medium flex-shrink-0">3</span>
                    <p>Deactivate jobs when positions are filled - you can reactivate them later</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* News Import Tab */}
        {activeTab === 'newsimport' && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Newspaper className="h-5 w-5 text-emerald-600" />
                  News Import Controls
                </CardTitle>
                <CardDescription>
                  Check current sources and review retained import outcomes
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Import Options */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Add New Articles */}
                  <Card className="border-2 border-emerald-200 dark:border-emerald-800">
                    <CardContent className="pt-6">
                      <div className="text-center space-y-4">
                        <div className="h-12 w-12 bg-emerald-100 dark:bg-emerald-900 rounded-full flex items-center justify-center mx-auto">
                          <PlusCircle className="h-6 w-6 text-emerald-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-foreground dark:text-white">Run News Import</h3>
                          <p className="text-sm text-muted-foreground dark:text-gray-400 mt-1">
                            Check current RSS and research sources for suitable Cheshire Today stories.
                          </p>
                        </div>
                        <ul className="text-xs text-muted-foreground dark:text-gray-400 text-left space-y-1 break-words">
                          <li>• Prioritises Cheshire local reporting</li>
                          <li>• Includes business, finance and AI &amp; Tech coverage</li>
                          <li>• Applies duplicate, image, locality and quality checks</li>
                          <li>• Strong articles may publish; others are sent to Manual Review</li>
                          <li>• Results depend on current source availability</li>
                        </ul>
                        <Button
                          onClick={handleImportNews}
                          disabled={importLoading}
                          className="w-full bg-emerald-600 hover:bg-emerald-700"
                          data-testid="import-news-btn"
                        >
                          {importLoading ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Importing...
                            </>
                          ) : (
                            <>
                              <PlusCircle className="h-4 w-4 mr-2" />
                              Run News Import
                            </>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Archive and Refresh */}
                  <Card className="border-2 border-amber-200 dark:border-amber-800">
                    <CardContent className="pt-6">
                      <div className="text-center space-y-4">
                        <div className="h-12 w-12 bg-amber-100 dark:bg-amber-900 rounded-full flex items-center justify-center mx-auto">
                          <Archive className="h-6 w-6 text-amber-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-foreground dark:text-white">Archive All &amp; Run Fresh Import</h3>
                          <p className="text-sm text-muted-foreground dark:text-gray-400 mt-1">
                            Archive the current active article pool, then run a fresh news import.
                          </p>
                        </div>
                        <div className="bg-amber-50 dark:bg-amber-900/20 p-3 rounded-lg">
                          <p className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1">
                            <Archive className="h-3 w-3" />
                            This is a broad maintenance action. Existing articles remain available in the archive.
                          </p>
                        </div>
                        <Button
                          onClick={handleClearAndRefresh}
                          disabled={importLoading}
                          className="w-full bg-amber-600 hover:bg-amber-700"
                          data-testid="clear-refresh-btn"
                        >
                          {importLoading ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Archiving...
                            </>
                          ) : (
                            <>
                              <Archive className="h-4 w-4 mr-2" />
                              Archive All &amp; Run Fresh Import
                            </>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Backfill Locations */}
                  <Card className="border-2 border-blue-200 dark:border-blue-800">
                    <CardContent className="pt-6">
                      <div className="text-center space-y-4">
                        <div className="h-12 w-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto">
                          <MapPin className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-foreground dark:text-white">Recalculate Article Locations</h3>
                          <p className="text-sm text-muted-foreground dark:text-gray-400 mt-1">
                            Review existing article text and update recognised Cheshire location tags.
                          </p>
                        </div>
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                          <p className="text-xs text-blue-600 dark:text-blue-400 flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            Supports Chester, Warrington, Crewe, Macclesfield, Wilmslow, Knutsford and Northwich.
                          </p>
                        </div>
                        <Button
                          onClick={handleBackfillLocations}
                          disabled={backfillLoading}
                          className="w-full bg-blue-600 hover:bg-blue-700"
                          data-testid="backfill-locations-btn"
                        >
                          {backfillLoading ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Scanning Articles...
                            </>
                          ) : (
                            <>
                              <MapPin className="h-4 w-4 mr-2" />
                              Recalculate Locations
                            </>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Import Results */}
                {importResult && (
                  (() => {
                    const completion = formatImportCompletion(importResult);
                    return (
                  <Card className="bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
                        <CheckCircle className="h-5 w-5" />
                        Import Results
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="mb-4 text-sm text-emerald-800 dark:text-emerald-200">
                        {completion.message}
                      </p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">{completion.publicImported}</p>
                          <p className="text-xs text-muted-foreground dark:text-gray-400">Public Added</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-amber-700 dark:text-amber-300">{completion.manualReviewImported}</p>
                          <p className="text-xs text-muted-foreground dark:text-gray-400">Manual Review</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{completion.retained}</p>
                          <p className="text-xs text-muted-foreground dark:text-gray-400">Total Retained</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                            {completion.estimatedCost === null
                              ? '—'
                              : `$${completion.estimatedCost.toFixed(4)}`}
                          </p>
                          <p className="text-xs text-muted-foreground dark:text-gray-400">Estimated Cost</p>
                        </div>
                      </div>
                      <p className="mt-4 text-xs text-muted-foreground dark:text-gray-400">
                        Category breakdown: {importResult.cheshire_articles || 0} Local/Cheshire
                        {' · '}{importResult.uk_articles || 0} UK
                        {' · '}{importResult.business_articles || 0} Business
                        {' · '}{importResult.tech_articles || 0} AI/Tech
                      </p>
                    </CardContent>
                  </Card>
                    );
                  })()
                )}
              </CardContent>
            </Card>

            {/* RSS Sources Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <LinkIcon className="h-5 w-5 text-muted-foreground" />
                  News Sources
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <h4 className="font-medium text-foreground dark:text-white mb-2">Local Cheshire Sources</h4>
                    <ul className="space-y-1 text-muted-foreground dark:text-gray-400">
                      <li>• Cheshire Live</li>
                      <li>• Chester Standard and Warrington Guardian</li>
                      <li>• Filtered Cheshire town and council searches</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground dark:text-white mb-2">National UK Sources</h4>
                    <ul className="space-y-1 text-muted-foreground dark:text-gray-400">
                      <li>• BBC News business and technology feeds</li>
                      <li>• Guardian money and finance coverage</li>
                      <li>• Sky News business and technology feeds</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Add/Edit Job Dialog */}
      <Dialog open={showAddJob} onOpenChange={(open) => { 
        if (!open) { 
          setShowAddJob(false); 
          setEditingJob(null);
          setJobForm({ title: '', company: '', location: 'Macclesfield', job_type: 'Full-time', salary: '', description: '', requirements: '', category: 'Other', apply_url: '', apply_email: '' }); 
        } 
      }}>
        <DialogContent className="admin-mobile-scope max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {editingJob ? <Edit className="h-5 w-5" /> : <PlusCircle className="h-5 w-5" />}
              {editingJob ? 'Edit Job Listing' : 'Add New Job'}
            </DialogTitle>
            <DialogDescription>
              {editingJob ? 'Update the job details below' : 'Create a new job listing for the Cheshire Jobs board'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="job-title">Job Title *</Label>
                <Input
                  id="job-title"
                  value={jobForm.title}
                  onChange={(e) => setJobForm({...jobForm, title: e.target.value})}
                  placeholder="e.g. Software Developer"
                  data-testid="job-title-input"
                />
              </div>
              <div>
                <Label htmlFor="job-company">Company *</Label>
                <Input
                  id="job-company"
                  value={jobForm.company}
                  onChange={(e) => setJobForm({...jobForm, company: e.target.value})}
                  placeholder="e.g. Tech Corp Ltd"
                  data-testid="job-company-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="job-location">Location</Label>
                <Select value={jobForm.location} onValueChange={(val) => setJobForm({...jobForm, location: val})}>
                  <SelectTrigger data-testid="job-location-select">
                    <SelectValue placeholder="Select location" />
                  </SelectTrigger>
                  <SelectContent>
                    {(jobOptions.locations.length > 0 ? jobOptions.locations : ['Macclesfield', 'Chester', 'Crewe', 'Warrington', 'Wilmslow', 'Knutsford', 'Northwich', 'Congleton', 'Nantwich', 'Sandbach']).map(loc => (
                      <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="job-type">Job Type</Label>
                <Select value={jobForm.job_type} onValueChange={(val) => setJobForm({...jobForm, job_type: val})}>
                  <SelectTrigger data-testid="job-type-select">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {(jobOptions.job_types.length > 0 ? jobOptions.job_types : ['Full-time', 'Part-time', 'Contract', 'Temporary', 'Remote', 'Apprenticeship']).map(type => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="job-salary">Salary (optional)</Label>
                <Input
                  id="job-salary"
                  value={jobForm.salary}
                  onChange={(e) => setJobForm({...jobForm, salary: e.target.value})}
                  placeholder="e.g. £30,000 - £40,000"
                  data-testid="job-salary-input"
                />
              </div>
              <div>
                <Label htmlFor="job-category">Category</Label>
                <Select value={jobForm.category} onValueChange={(val) => setJobForm({...jobForm, category: val})}>
                  <SelectTrigger data-testid="job-category-select">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {(jobOptions.categories.length > 0 ? jobOptions.categories : ['IT & Technology', 'Healthcare', 'Education', 'Retail', 'Hospitality', 'Manufacturing', 'Finance', 'Construction', 'Transport', 'Other']).map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="job-description">Job Description *</Label>
              <Textarea
                id="job-description"
                value={jobForm.description}
                onChange={(e) => setJobForm({...jobForm, description: e.target.value})}
                placeholder="Describe the role, responsibilities, and what makes this opportunity exciting..."
                rows={4}
                data-testid="job-description-input"
              />
            </div>

            <div>
              <Label htmlFor="job-requirements">Requirements (optional)</Label>
              <Textarea
                id="job-requirements"
                value={jobForm.requirements}
                onChange={(e) => setJobForm({...jobForm, requirements: e.target.value})}
                placeholder="List skills, qualifications, or experience required..."
                rows={3}
                data-testid="job-requirements-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="job-apply-url">Apply URL (optional)</Label>
                <Input
                  id="job-apply-url"
                  value={jobForm.apply_url}
                  onChange={(e) => setJobForm({...jobForm, apply_url: e.target.value})}
                  placeholder="https://..."
                  data-testid="job-apply-url-input"
                />
              </div>
              <div>
                <Label htmlFor="job-apply-email">Apply Email (optional)</Label>
                <Input
                  id="job-apply-email"
                  type="text"
                  value={jobForm.apply_email}
                  onChange={(e) => setJobForm({...jobForm, apply_email: e.target.value})}
                  placeholder="hr@company.com"
                  data-testid="job-apply-email-input"
                />
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 mt-4">
            <Button variant="outline" onClick={() => { setShowAddJob(false); setEditingJob(null); }}>
              Cancel
            </Button>
            <Button 
              onClick={editingJob ? async () => {
                try {
                  const response = await fetch(`${getApiUrl()}/api/admin/jobs/${editingJob.id}`, {
                    method: 'PUT',
                    headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
                    body: JSON.stringify(jobForm)
                  });
                  const data = await response.json();
                  if (data.success) {
                    toast({ title: "✅ Job Updated", description: `${jobForm.title} has been updated` });
                    setShowAddJob(false);
                    setEditingJob(null);
                    setJobForm({ title: '', company: '', location: 'Macclesfield', job_type: 'Full-time', salary: '', description: '', requirements: '', category: 'Other', apply_url: '', apply_email: '' });
                    fetchAllData();
                  }
                } catch (error) {
                  toast({ title: "Error", description: "Failed to update job", variant: "destructive" });
                }
              } : handleCreateJob}
              className="bg-blue-600 hover:bg-blue-700"
              data-testid="save-job-button"
            >
              {editingJob ? 'Update Job' : 'Create Job'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <SocialPublishingDialog
        open={Boolean(socialPublishingArticle)}
        article={socialPublishingArticle}
        apiUrl={getApiUrl()}
        token={localStorage.getItem(TOKEN_KEY) || ''}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setSocialPublishingArticle(null);
        }}
      />

      {/* Add/Edit Article Dialog */}
      <Dialog open={showAddArticle} onOpenChange={(open) => { if (!open) { setShowAddArticle(false); resetArticleForm(); } }}>
        <DialogContent
          className="admin-mobile-scope admin-article-editor-dialog box-border max-w-2xl min-w-0 max-h-[90vh] overflow-x-hidden overflow-y-auto"
          data-testid="admin-article-editor-dialog"
        >
          <DialogHeader
            className="admin-article-editor-sticky-header"
            data-testid="admin-article-editor-sticky-header"
          >
            <DialogTitle className="flex items-center gap-2">
              {editingArticle ? <Edit className="h-5 w-5" /> : <PlusCircle className="h-5 w-5" />}
              {editingArticle ? 'Edit Article' : 'Add New Article'}
            </DialogTitle>
            <DialogDescription>
              {editingArticle ? 'Update the article details below' : 'Create a new article manually'}
            </DialogDescription>
            <DialogClose
              className="admin-article-editor-sticky-close hidden items-center justify-center rounded-md text-gray-600 ring-offset-white transition-colors hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 dark:text-gray-300 dark:ring-offset-gray-800 dark:hover:bg-gray-700 dark:hover:text-white"
              data-testid="admin-article-editor-sticky-close"
            >
              <X className="h-5 w-5" />
              <span className="sr-only">Close article editor</span>
            </DialogClose>
          </DialogHeader>

          <form onSubmit={handleSubmitArticle} className="min-w-0 space-y-4" data-testid="admin-article-editor-form">
            {articleEditorOrigin === 'manual_review' && (
              <aside
                className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100"
                aria-label="Manual Review publication notice"
                data-testid="manual-review-publication-notice"
              >
                Updating this Manual Review article may restore it to the live site if all existing publication safeguards pass. If any safeguard still fails, it will remain in Manual Review.
              </aside>
            )}
            {openAIRewriteDiagnostics && (
              <details className="rounded-lg border-2 border-purple-200 bg-purple-50 p-4 dark:border-purple-800 dark:bg-purple-950/30">
                <summary className="cursor-pointer font-semibold text-purple-900 dark:text-purple-100">
                  OpenAI Rewrite Diagnostics
                </summary>
                <div className="mt-4 space-y-4">
                  <div className="rounded-md border border-purple-200 bg-white p-3 text-sm dark:border-purple-800 dark:bg-gray-900">
                    <p className="font-semibold text-purple-900 dark:text-purple-100">
                      Read-only editorial verification
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      These session-only diagnostics are not part of the editable article and will not be saved.
                    </p>
                  </div>

                  <dl className="grid grid-cols-1 gap-3 text-sm md:grid-cols-2">
                    <div>
                      <dt className="font-medium">Editorial guard triggered</dt>
                      <dd>{String(openAIRewriteDiagnostics.draft?.editorial_guard_triggered ?? false)}</dd>
                    </div>
                    <div>
                      <dt className="font-medium">Editorial guard corrected</dt>
                      <dd>{String(openAIRewriteDiagnostics.draft?.editorial_guard_corrected ?? false)}</dd>
                    </div>
                    <div>
                      <dt className="font-medium">Source fetch status</dt>
                      <dd className="break-words">{openAIRewriteDiagnostics.draft?.source_fetch_status || 'Not reported'}</dd>
                    </div>
                    <div>
                      <dt className="font-medium">Source page content length</dt>
                      <dd>{openAIRewriteDiagnostics.draft?.source_page_content_length ?? 'Not reported'}</dd>
                    </div>
                    <div>
                      <dt className="font-medium">Research fact pack available</dt>
                      <dd>{String(openAIRewriteDiagnostics.draft?.research_fact_pack_available ?? false)}</dd>
                    </div>
                    <div>
                      <dt className="font-medium">Research source count</dt>
                      <dd>{openAIRewriteDiagnostics.draft?.research_source_count ?? 'Not reported'}</dd>
                    </div>
                  </dl>

                  <div className="space-y-2">
                    <p className="text-sm font-medium">Editorial guard violations</p>
                    <pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded-md bg-gray-950 p-3 text-xs text-gray-100">
                      {JSON.stringify(openAIRewriteDiagnostics.draft?.editorial_guard_violations || [], null, 2)}
                    </pre>
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm font-medium">Remaining editorial guard violations</p>
                    <pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded-md bg-gray-950 p-3 text-xs text-gray-100">
                      {JSON.stringify(openAIRewriteDiagnostics.draft?.editorial_guard_remaining_violations || [], null, 2)}
                    </pre>
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm font-medium">Editor notes</p>
                    <pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded-md bg-gray-950 p-3 text-xs text-gray-100">
                      {openAIRewriteDiagnostics.draft?.editor_notes || 'No editor notes returned.'}
                    </pre>
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm font-medium">Complete research fact pack</p>
                    <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-md bg-gray-950 p-3 text-xs text-gray-100">
                      {JSON.stringify(openAIRewriteDiagnostics.draft?.research_fact_pack || {}, null, 2)}
                    </pre>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCopyOpenAIRewriteDiagnostics}
                  >
                    Copy diagnostics JSON
                  </Button>

                  <details className="rounded-md border border-purple-200 bg-white p-3 dark:border-purple-800 dark:bg-gray-900">
                    <summary className="cursor-pointer text-sm font-medium">
                      Raw rewrite response JSON
                    </summary>
                    <pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap rounded-md bg-gray-950 p-3 text-xs text-gray-100">
                      {JSON.stringify(openAIRewriteDiagnostics, null, 2)}
                    </pre>
                  </details>
                </div>
              </details>
            )}

            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={articleForm.title}
                onChange={(e) => setArticleForm({...articleForm, title: e.target.value})}
                placeholder="Enter article title"
                required
                data-testid="article-title-input"
              />
            </div>

            {/* Summary / short preview */}
            <div className="space-y-2">
              <Label htmlFor="summary">Short preview / intro</Label>
              <Textarea
                id="summary"
                value={articleForm.summary}
                onChange={(e) => setArticleForm({...articleForm, summary: e.target.value})}
                placeholder="This controls the short intro shown above Continue reading..."
                rows={3}
                data-testid="article-summary-input"
              />
              <p className="text-xs text-muted-foreground">
                Used as the visible intro below the headline and for article previews. Keep it around 1 sentence.
              </p>
            </div>

            {/* Content */}
            <div className="space-y-2">
              <Label htmlFor="content">Content *</Label>
              <Textarea
                id="content"
                value={articleForm.content}
                onChange={(e) => setArticleForm({...articleForm, content: e.target.value})}
                placeholder="Write your article content here..."
                required
                rows={8}
                data-testid="article-content-input"
              />
            </div>

            {/* Category and Author Row */}
            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2" data-testid="article-category-author-row">
              <div className="min-w-0 space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select 
                  value={typeof articleForm.category === 'string' ? articleForm.category : ''}
                  onValueChange={(value) => setArticleForm({...articleForm, category: value})}
                >
                  <SelectTrigger data-testid="article-category-select" className="h-auto min-h-9 min-w-0 whitespace-normal text-left [&>span]:line-clamp-none [&>span]:break-words">
                    <SelectValue placeholder={articleForm.category === '' ? 'Empty stored category' : 'No stored category'} />
                  </SelectTrigger>
                  <SelectContent className="max-w-[calc(100vw-2rem)]">
                    {hasHistoricalArticleCategory && (
                      <SelectGroup>
                        <SelectLabel>Current stored category</SelectLabel>
                        <SelectItem value={articleForm.category} className="break-words">
                          {JSON.stringify(articleForm.category)} (current stored value)
                        </SelectItem>
                      </SelectGroup>
                    )}
                    {ARTICLE_CATEGORIES.map(option => (
                      <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                    ))}
                    <SelectGroup>
                      <SelectLabel>Legacy editorial categories</SelectLabel>
                      {LEGACY_ARTICLE_CATEGORIES.map(category => (
                        <SelectItem key={category} value={category}>{category} (legacy)</SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <p data-testid="article-category-value" className="break-words text-xs text-muted-foreground">
                  Category value: {JSON.stringify(articleForm.category) ?? 'not recorded'}. Unchanged unless you select a different category.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="author">Author</Label>
                <Input
                  id="author"
                  value={articleForm.author}
                  onChange={(e) => setArticleForm({...articleForm, author: e.target.value})}
                  placeholder="Author name"
                  data-testid="article-author-input"
                />
              </div>
            </div>

            <fieldset className="min-w-0 space-y-3 rounded-lg border p-3" data-testid="article-primary-location">
              <legend className="px-1 text-sm font-medium">Verified primary story location</legend>
              <p className="text-xs text-muted-foreground">Review the complete article and original source. This describes the story, not its catchment or town-hub routing. No location is inferred here.</p>
              <p className="break-words text-xs text-muted-foreground" data-testid="primary-location-status">
                Stored: {editingArticle?.primary_location === null ? 'deliberately cleared' : getPrimaryLocationLabel(editingArticle) || (editingArticle?.primary_location ? 'needs review / not verified' : 'not assessed')}.
                {primaryLocationEditor.action === 'clear' ? ' Will be cleared on save.' : ' Rewrites require review; an unchanged location is preserved on unrelated edits.'}
              </p>
              <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="min-w-0 space-y-1">
                  <Label htmlFor="primary-location-kind">Coverage</Label>
                  <select id="primary-location-kind" className="h-10 w-full min-w-0 rounded-md border bg-background px-2 text-sm" value={primaryLocationEditor.kind}
                    onChange={e => setPrimaryLocationEditor({ ...primaryLocationEditor, kind: e.target.value, action: 'edit', basis: '' })}>
                    <option value="place">Town, village or place</option><option value="countywide">Countywide</option><option value="national">National</option><option value="multiple">Multiple primary places</option>
                  </select>
                </div>
                <div className="min-w-0 space-y-1">
                  <Label htmlFor="primary-location-label">Verified place or area</Label>
                  <Input id="primary-location-label" maxLength={80} value={primaryLocationEditor.label} placeholder="e.g. Astbury or Cheshire-wide"
                    onChange={e => setPrimaryLocationEditor({ ...primaryLocationEditor, label: e.target.value, action: 'edit', basis: '' })} />
                </div>
              </div>
              <label className="flex min-h-11 items-start gap-2 text-sm" htmlFor="primary-location-confirm">
                <input id="primary-location-confirm" type="checkbox" className="mt-1 shrink-0" checked={primaryLocationConfirmed}
                  disabled={!primaryLocationEditor.label.trim()} onChange={e => setPrimaryLocationEditor({ ...primaryLocationEditor, action: e.target.checked ? 'confirm' : 'edit', basis: e.target.checked ? primaryLocationBasis : '' })} />
                <span>I have reviewed the complete final article and original source and confirm this as its primary geographical subject.</span>
              </label>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setPrimaryLocationEditor(primaryLocationEditorState(editingArticle))}>Keep stored location</Button>
                <Button type="button" variant="outline" size="sm" onClick={() => setPrimaryLocationEditor({ kind: 'place', label: '', action: 'clear', basis: '' })}>Clear verified location</Button>
              </div>
              <p className="text-xs text-muted-foreground">Unknown geography has no public location label. Use Cheshire-wide only for verified wider-area coverage. Saving does not change town-hub routing.</p>
              <div className="min-w-0 space-y-2 border-t pt-3" data-testid="article-geography-assessment">
                <p className="text-sm font-medium">AI geographical suggestion — not confirmed</p>
                <p className="text-xs text-muted-foreground">Check with ChatGPT reviews the complete current editor text without rewriting or saving it. This explicit AI review incurs a cost. No AI request runs while typing or saving. A source URL alone is not source verification.</p>
                <Button type="button" variant="outline" size="sm" className="min-h-11 h-auto whitespace-normal text-left"
                  disabled={visibleGeography?.loading || articleSubmitting} onClick={handleEditorAIReview}>
                  {visibleGeography?.loading ? 'Reviewing current article…' : 'Check with ChatGPT — current editor'}
                </Button>
                <div className="min-w-0 space-y-2 break-words text-xs" role="status" aria-live="polite">
                  {visibleGeography?.error && <p className="text-destructive dark:text-red-300">{visibleGeography.error}</p>}
                  {geographyAssessment && !boundGeographyAssessment && <p className="text-muted-foreground">Assessment binding is unavailable or does not match this final content. Request a fresh review or assign the location manually.</p>}
                  {boundGeographyAssessment && <>
                    <p>{geographySuggestion ? `Suggested: ${geographySuggestion.label}.` : `Assessment: ${boundGeographyAssessment.outcome || 'unavailable'} — no applicable suggestion.`} Owner confirmation is still required.</p>
                    <p className="text-muted-foreground">Article coverage: {visibleGeography.assessment.metadata?.coverage?.article === 'complete_available_text' ? 'complete available text' : 'incomplete or changed'}; source evidence: {visibleGeography.assessment.metadata?.coverage?.source === 'available_extract' ? 'available extract; publisher completeness unknown' : 'not independently verified'}.</p>
                    {(visibleGeography.assessment.support || []).map((item, index) => <p key={`support-${index}`}>Evidence ({item.basis}): “{item.quote}”</p>)}
                    {(visibleGeography.assessment.limitations || []).map((item, index) => <p key={`limit-${index}`} className="text-muted-foreground">{item}</p>)}
                    {geographySuggestion && <Button type="button" size="sm" variant="outline" className="min-h-11 h-auto whitespace-normal"
                      onClick={() => {
                        setPrimaryLocationEditor({ ...geographySuggestion, action: 'edit', basis: '' });
                        setEditorGeography({ basis: geographyBasis, assessment: visibleGeography.assessment });
                      }}>Use suggestion — still unconfirmed</Button>}
                  </>}
                </div>
              </div>
            </fieldset>

            {/* Source and Source URL */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="source">Source</Label>
                <Input
                  id="source"
                  value={articleForm.source}
                  onChange={(e) => setArticleForm({...articleForm, source: e.target.value})}
                  placeholder="e.g. Cheshire Live, BBC News"
                  data-testid="article-source-input"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="source_url">Source URL</Label>
                <Input
                  id="source_url"
                  value={articleForm.source_url}
                  onChange={(e) => setArticleForm({...articleForm, source_url: e.target.value})}
                  placeholder="https://example.com/original-story"
                  data-testid="article-source-url-input"
                />
              </div>
            </div>

            {/* Image URL */}
            <div className="space-y-2">
              <Label htmlFor="image" className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4" />
                Image URL
              </Label>
              <Input
                id="image"
                value={articleForm.image}
                onChange={(e) => {
                  const image = e.target.value;
                  setArticleForm(current => ({ ...current, image, image_dimensions: null }));
                }}
                placeholder="https://example.com/image.jpg (optional)"
                data-testid="article-image-input"
              />
              {articleForm.image && (
                <div className="mt-2">
                  <img 
                    key={articleForm.image}
                    src={articleForm.image.trim()}
                    alt="Preview" 
                    className="h-32 w-auto object-cover rounded-lg border"
                    onLoad={(e) => {
                      const preview = e.currentTarget;
                      const image = preview.getAttribute('src');
                      const dimensions = getArticleImageDimensions({
                        image,
                        image_dimensions: { url: image, width: preview.naturalWidth, height: preview.naturalHeight }
                      });
                      if (!dimensions) return;
                      // Compare against current form state, not this callback's render.
                      setArticleForm(current => current.image.trim() === image
                        ? { ...current, image_dimensions: dimensions } : current);
                    }}
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                </div>
              )}
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <Label htmlFor="tags">Tags</Label>
              <Input
                id="tags"
                value={articleForm.tags}
                onChange={(e) => setArticleForm({...articleForm, tags: e.target.value})}
                placeholder="cheshire, local, news (comma separated)"
                data-testid="article-tags-input"
              />
            </div>

            {/* Featured Toggle */}
            <div className="flex items-center justify-between p-3 bg-muted dark:bg-gray-800 rounded-lg">
              <div>
                <Label htmlFor="featured" className="font-medium">Featured Article</Label>
                <p className="text-sm text-muted-foreground">Show this article prominently on the homepage</p>
              </div>
              <Switch
                id="featured"
                checked={articleForm.featured}
                onCheckedChange={(checked) => setArticleForm({...articleForm, featured: checked})}
                data-testid="article-featured-toggle"
              />
            </div>

            <DialogFooter className="gap-2 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => { setShowAddArticle(false); resetArticleForm(); }}
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                disabled={articleSubmitting || !articleForm.title || !articleForm.content}
                className="bg-blue-600 hover:bg-blue-700"
                data-testid="submit-article-button"
              >
                {articleSubmitting ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Check className="h-4 w-4 mr-2" />
                )}
                {articleEditorOrigin === 'manual_review'
                  ? 'Review and Update'
                  : editingArticle
                    ? 'Update Article'
                    : 'Publish Article'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Affiliate Product Dialog */}
      <Dialog open={showAddAffiliate} onOpenChange={(open) => { if (!open) { setShowAddAffiliate(false); resetAffiliateForm(); } }}>
        <DialogContent className="admin-mobile-scope max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-amber-600" />
              {editingAffiliate ? 'Edit Affiliate Product' : 'Add Affiliate Product'}
            </DialogTitle>
            <DialogDescription>
              {editingAffiliate ? 'Update the product details below' : 'Add an Amazon product to display on your site'}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmitAffiliate} className="space-y-4">
            {/* Product Name */}
            <div className="space-y-2">
              <Label htmlFor="affiliate-name">Product Name *</Label>
              <Input
                id="affiliate-name"
                value={affiliateForm.name}
                onChange={(e) => setAffiliateForm({...affiliateForm, name: e.target.value})}
                placeholder="e.g., Wireless Earbuds, Walking Boots"
                required
                data-testid="affiliate-name-input"
              />
            </div>

            {/* Amazon URL */}
            <div className="space-y-2">
              <Label htmlFor="affiliate-url">Amazon URL *</Label>
              <Input
                id="affiliate-url"
                value={affiliateForm.url}
                onChange={(e) => setAffiliateForm({...affiliateForm, url: e.target.value})}
                placeholder="https://www.amazon.co.uk/..."
                required
                data-testid="affiliate-url-input"
              />
              <p className="text-xs text-muted-foreground">Paste any Amazon.co.uk product or search URL. Your affiliate tag will be added automatically.</p>
            </div>

            {/* Price */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="affiliate-price">Price Display *</Label>
                <Input
                  id="affiliate-price"
                  value={affiliateForm.price}
                  onChange={(e) => setAffiliateForm({...affiliateForm, price: e.target.value})}
                  placeholder="From £19.99"
                  required
                  data-testid="affiliate-price-input"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="affiliate-rating">Rating</Label>
                <Input
                  id="affiliate-rating"
                  type="number"
                  step="0.1"
                  min="1"
                  max="5"
                  value={affiliateForm.rating}
                  onChange={(e) => setAffiliateForm({...affiliateForm, rating: parseFloat(e.target.value) || 4.5})}
                  data-testid="affiliate-rating-input"
                />
              </div>
            </div>

            {/* Image URL */}
            <div className="space-y-2">
              <Label htmlFor="affiliate-image">Product Image URL</Label>
              <Input
                id="affiliate-image"
                value={affiliateForm.image}
                onChange={(e) => setAffiliateForm({...affiliateForm, image: e.target.value})}
                placeholder="https://images.unsplash.com/..."
                data-testid="affiliate-image-input"
              />
              <p className="text-xs text-muted-foreground">Use Unsplash or another image source. Amazon images may not work directly.</p>
            </div>

            {/* Image Preview */}
            {affiliateForm.image && (
              <div className="flex justify-center">
                <img 
                  src={affiliateForm.image} 
                  alt="Preview" 
                  className="w-24 h-24 object-cover rounded-lg border"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </div>
            )}

            {/* Category */}
            <div className="space-y-2">
              <Label htmlFor="affiliate-category">Category</Label>
              <Select
                value={affiliateForm.category}
                onValueChange={(value) => setAffiliateForm({...affiliateForm, category: value})}
              >
                <SelectTrigger data-testid="affiliate-category-select">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">Default (All Articles)</SelectItem>
                  {AFFILIATE_CATEGORIES.map(cat => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">Products show alongside articles in matching categories</p>
            </div>

            {/* Active Toggle */}
            <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <div>
                <Label htmlFor="affiliate-active" className="font-medium">Active</Label>
                <p className="text-sm text-muted-foreground">Show this product on the site</p>
              </div>
              <Switch
                id="affiliate-active"
                checked={affiliateForm.active}
                onCheckedChange={(checked) => setAffiliateForm({...affiliateForm, active: checked})}
                data-testid="affiliate-active-toggle"
              />
            </div>

            <DialogFooter className="gap-2 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => { setShowAddAffiliate(false); resetAffiliateForm(); }}
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                disabled={affiliateSubmitting || !affiliateForm.name || !affiliateForm.url || !affiliateForm.price}
                className="bg-amber-600 hover:bg-amber-700"
                data-testid="submit-affiliate-button"
              >
                {affiliateSubmitting ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Check className="h-4 w-4 mr-2" />
                )}
                {editingAffiliate ? 'Update Product' : 'Add Product'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <Dialog open={confirmDialog.open} onOpenChange={(open) => !open && confirmDialog.onCancel?.()}>
        <DialogContent
          className="admin-mobile-scope sm:max-w-md"
          onCloseAutoFocus={(event) => {
            const trigger = publishedRowConfirmationTriggerRef.current;
            publishedRowConfirmationTriggerRef.current = null;
            if (trigger?.isConnected) {
              event.preventDefault();
              trigger.focus();
            }
          }}
        >
          <DialogHeader>
            <DialogTitle className={`flex items-center gap-2 ${
              confirmDialog.variant === 'destructive' ? 'text-red-600' : 
              confirmDialog.variant === 'warning' ? 'text-amber-600' : 'text-foreground dark:text-white'
            }`}>
              {confirmDialog.variant === 'destructive' && <AlertTriangle className="h-5 w-5" />}
              {confirmDialog.variant === 'warning' && <AlertCircle className="h-5 w-5" />}
              {confirmDialog.variant === 'default' && <CheckCircle className="h-5 w-5 text-emerald-600" />}
              {confirmDialog.title}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground dark:text-gray-400 pt-2">
              {confirmDialog.description}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => confirmDialog.onCancel?.()}
              className="flex-1"
            >
              {confirmDialog.cancelText}
            </Button>
            <Button 
              type="button"
              onClick={() => confirmDialog.action?.()}
              className={`flex-1 ${
                confirmDialog.variant === 'destructive' ? 'bg-red-600 hover:bg-red-700' : 
                confirmDialog.variant === 'warning' ? 'bg-amber-600 hover:bg-amber-700' : 
                'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {confirmDialog.confirmText}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
    </HelmetProvider>
  );
};

export default AdminDashboard;
