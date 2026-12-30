from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import (
    AdminOverviewView, AdvertiserDashboardView, AlbumViewSet, ArtistPortalView,
    ArtistViewSet, ChartsView, EventViewSet, GlobalSearchView, HomeFeedView,
    HymnViewSet, LabelDashboardView, ListenerDashboardView, ListeningHistoryView,
    LoginView, MeView, MusicVideoViewSet, NewsArticleViewSet, NewsletterView,
    OrganiserDashboardView, PlaylistViewSet, PromotionMarketplaceView,
    RegisterView, SongViewSet, SupportTicketView
)

router = DefaultRouter()
router.register(r'songs', SongViewSet, basename='song')
router.register(r'artists', ArtistViewSet, basename='artist')
router.register(r'albums', AlbumViewSet, basename='album')
router.register(r'videos', MusicVideoViewSet, basename='video')
router.register(r'hymns', HymnViewSet, basename='hymn')
router.register(r'news', NewsArticleViewSet, basename='news')
router.register(r'events', EventViewSet, basename='event')
router.register(r'playlists', PlaylistViewSet, basename='playlist')

urlpatterns = [
    path('', include(router.urls)),
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/login/', LoginView.as_view(), name='login'),
    path('auth/me/', MeView.as_view(), name='me'),
    path('home/', HomeFeedView.as_view(), name='home-feed'),
    path('charts/', ChartsView.as_view(), name='charts'),
    path('search/', GlobalSearchView.as_view(), name='global-search'),
    path('listener-dashboard/', ListenerDashboardView.as_view(), name='listener-dashboard'),
    path('artist-portal/', ArtistPortalView.as_view(), name='artist-portal'),
    path('label-dashboard/', LabelDashboardView.as_view(), name='label-dashboard'),
    path('advertiser-dashboard/', AdvertiserDashboardView.as_view(), name='advertiser-dashboard'),
    path('organiser-dashboard/', OrganiserDashboardView.as_view(), name='organiser-dashboard'),
    path('promotions/', PromotionMarketplaceView.as_view(), name='promotions'),
    path('admin-overview/', AdminOverviewView.as_view(), name='admin-overview'),
    path('newsletter/', NewsletterView.as_view(), name='newsletter'),
    path('support/', SupportTicketView.as_view(), name='support'),
    path('history/', ListeningHistoryView.as_view(), name='listening-history'),
]
