import uuid
from datetime import date, timedelta
from django.contrib.auth import authenticate, get_user_model
from django.db.models import F, Q, Sum
from django.utils.text import slugify
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import (
    Album, Artist, ArtistFollow, Category, Event, EventTicket, Hymn,
    ListeningHistory, MusicVideo, NewsArticle, NewsletterSubscriber, Playlist,
    PromotionCampaign, PromotionPackage, RecordLabel, Song, SongComment,
    SupportTicket, UserLike
)
from .serializers import (
    AlbumSerializer, ArtistSerializer, CategorySerializer, EventSerializer,
    EventTicketSerializer, HymnSerializer, ListeningHistorySerializer,
    MusicVideoSerializer, NewsArticleSerializer, NewsletterSubscriberSerializer,
    PlaylistSerializer, PromotionCampaignSerializer, PromotionPackageSerializer,
    RecordLabelSerializer, RegisterSerializer, SongCommentSerializer,
    SongSerializer, SupportTicketSerializer, UserSerializer
)

User = get_user_model()


class IsAdminRole(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and (request.user.role == 'admin' or request.user.is_superuser))


class RegisterView(APIView):
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            if user.role == 'label':
                RecordLabel.objects.get_or_create(
                    owner=user,
                    defaults={
                        'name': user.first_name or f"{user.username} Records",
                        'country': user.country or 'Nigeria',
                        'location': user.state_city or 'Lagos',
                    }
                )
            refresh = RefreshToken.for_user(user)
            return Response({
                'user': UserSerializer(user).data,
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        user = authenticate(username=username, password=password)
        if not user and '@' in str(username):
            try:
                u = User.objects.get(email=username)
                user = authenticate(username=u.username, password=password)
            except User.DoesNotExist:
                pass
        if not user:
            return Response({'detail': 'Invalid username or password'}, status=status.HTTP_401_UNAUTHORIZED)
        if not user.is_active:
            return Response({'detail': 'Account is suspended. Contact Choicy Support.'}, status=status.HTTP_403_FORBIDDEN)
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        })


class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        liked_ids = list(UserLike.objects.filter(user=user).values_list('song_id', flat=True))
        followed_ids = list(ArtistFollow.objects.filter(user=user).values_list('artist_id', flat=True))
        return Response({
            'user': UserSerializer(user).data,
            'liked_song_ids': liked_ids,
            'followed_artist_ids': followed_ids,
        })


class ListenerDashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        ctx = {'request': request}
        liked_songs = Song.objects.filter(user_likes__user=user).select_related('artist', 'album')
        followed_artists = Artist.objects.filter(followers__user=user)
        playlists = Playlist.objects.filter(owner=user).prefetch_related('songs')
        history = ListeningHistory.objects.filter(user=user).select_related('song', 'song__artist').order_by('-played_at')[:25]
        tickets = EventTicket.objects.filter(user=user).select_related('event').order_by('-created_at')
        return Response({
            'user': UserSerializer(user).data,
            'liked_songs': SongSerializer(liked_songs, many=True, context=ctx).data,
            'followed_artists': ArtistSerializer(followed_artists, many=True, context=ctx).data,
            'playlists': PlaylistSerializer(playlists, many=True, context=ctx).data,
            'history': ListeningHistorySerializer(history, many=True, context=ctx).data,
            'tickets': EventTicketSerializer(tickets, many=True).data,
        })


class HomeFeedView(APIView):
    def get(self, request):
        ctx = {'request': request}
        approved_songs = Song.objects.filter(status='approved').select_related('artist', 'album')
        return Response({
            'hero_releases': SongSerializer(approved_songs.filter(is_featured=True)[:5], many=True, context=ctx).data,
            'trending_songs': SongSerializer(approved_songs.order_by('-streams_count')[:10], many=True, context=ctx).data,
            'latest_releases': SongSerializer(approved_songs.order_by('-release_date', '-id')[:10], many=True, context=ctx).data,
            'featured_gospel': SongSerializer(approved_songs.filter(is_gospel=True)[:8], many=True, context=ctx).data,
            'featured_secular': SongSerializer(approved_songs.filter(is_gospel=False)[:8], many=True, context=ctx).data,
            'nigerian_music': SongSerializer(approved_songs.filter(region='nigeria')[:8], many=True, context=ctx).data,
            'african_music': SongSerializer(approved_songs.filter(region='africa')[:8], many=True, context=ctx).data,
            'international_music': SongSerializer(approved_songs.filter(region='international')[:8], many=True, context=ctx).data,
            'sponsored_releases': SongSerializer(approved_songs.filter(is_sponsored=True)[:4], many=True, context=ctx).data,
            'popular_albums': AlbumSerializer(Album.objects.select_related('artist').order_by('-is_featured', '-release_date')[:8], many=True, context=ctx).data,
            'featured_artists': ArtistSerializer(Artist.objects.order_by('-is_featured', '-monthly_listeners')[:10], many=True, context=ctx).data,
            'top_charts': SongSerializer(approved_songs.filter(chart_rank__isnull=False).order_by('chart_rank')[:10], many=True, context=ctx).data,
            'latest_videos': MusicVideoSerializer(MusicVideo.objects.filter(status='approved').order_by('-release_date')[:6], many=True, context=ctx).data,
            'hymns_spotlight': HymnSerializer(Hymn.objects.order_by('number')[:6], many=True, context=ctx).data,
            'entertainment_news': NewsArticleSerializer(NewsArticle.objects.filter(status='published').order_by('-published_at')[:6], many=True, context=ctx).data,
            'upcoming_events': EventSerializer(Event.objects.filter(status='published').order_by('event_date')[:4], many=True, context=ctx).data,
            'official_playlists': PlaylistSerializer(Playlist.objects.filter(is_official=True)[:6], many=True, context=ctx).data,
            'promo_packages': PromotionPackageSerializer(PromotionPackage.objects.all()[:6], many=True).data,
        })


class SongViewSet(viewsets.ModelViewSet):
    serializer_class = SongSerializer

    def get_queryset(self):
        qs = Song.objects.filter(status='approved').select_related('artist', 'album')
        genre = self.request.query_params.get('genre')
        region = self.request.query_params.get('region')
        release_type = self.request.query_params.get('release_type')
        is_gospel = self.request.query_params.get('is_gospel')
        search = self.request.query_params.get('search')
        ordering = self.request.query_params.get('ordering', '-release_date')

        if genre and genre.lower() != 'all':
            qs = qs.filter(genre__icontains=genre)
        if region and region.lower() != 'all':
            qs = qs.filter(region=region.lower())
        if release_type and release_type.lower() != 'all':
            qs = qs.filter(release_type=release_type.lower())
        if is_gospel in ('true', '1'):
            qs = qs.filter(is_gospel=True)
        elif is_gospel in ('false', '0'):
            qs = qs.filter(is_gospel=False)
        if search:
            qs = qs.filter(
                Q(title__icontains=search) |
                Q(artist__stage_name__icontains=search) |
                Q(lyrics_text__icontains=search) |
                Q(genre__icontains=search)
            )
        if ordering in ('-streams_count', '-downloads_count', '-release_date', '-likes_count', 'chart_rank'):
            qs = qs.order_by(ordering)
        return qs

    @action(detail=True, methods=['post'])
    def play(self, request, pk=None):
        song = self.get_object()
        Song.objects.filter(pk=song.pk).update(streams_count=F('streams_count') + 1)
        if request.user.is_authenticated:
            ListeningHistory.objects.create(user=request.user, song=song)
        song.refresh_from_db()
        return Response({'streams_count': song.streams_count})

    @action(detail=True, methods=['post'])
    def download(self, request, pk=None):
        song = self.get_object()
        if not song.is_download_authorized:
            return Response(
                {'detail': 'Downloads are not authorised for this release.'},
                status=status.HTTP_403_FORBIDDEN
            )
        Song.objects.filter(pk=song.pk).update(downloads_count=F('downloads_count') + 1)
        song.refresh_from_db()
        url = request.build_absolute_uri(song.audio_file.url) if song.audio_file else song.audio_url
        return Response({'download_url': url, 'downloads_count': song.downloads_count})

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def like(self, request, pk=None):
        song = self.get_object()
        like_obj, created = UserLike.objects.get_or_create(user=request.user, song=song)
        if created:
            Song.objects.filter(pk=song.pk).update(likes_count=F('likes_count') + 1)
            liked = True
        else:
            like_obj.delete()
            Song.objects.filter(pk=song.pk, likes_count__gt=0).update(likes_count=F('likes_count') - 1)
            liked = False
        song.refresh_from_db()
        return Response({'liked': liked, 'likes_count': song.likes_count})

    @action(detail=True, methods=['get'])
    def related(self, request, pk=None):
        song = self.get_object()
        ctx = {'request': request}
        related_songs = Song.objects.filter(status='approved').exclude(pk=song.pk).filter(
            Q(genre__iexact=song.genre) | Q(region=song.region) | Q(is_gospel=song.is_gospel)
        ).select_related('artist', 'album').order_by('-streams_count')[:6]
        similar_artists = Artist.objects.exclude(pk=song.artist_id).filter(
            Q(primary_genre__iexact=song.genre) | Q(country=song.artist.country)
        ).order_by('-monthly_listeners')[:4]
        return Response({
            'related_songs': SongSerializer(related_songs, many=True, context=ctx).data,
            'similar_artists': ArtistSerializer(similar_artists, many=True, context=ctx).data,
        })

    @action(detail=True, methods=['get', 'post'])
    def comments(self, request, pk=None):
        song = self.get_object()
        if request.method == 'GET':
            qs = song.comments.filter(is_approved=True).select_related('user').order_by('-created_at')[:30]
            return Response(SongCommentSerializer(qs, many=True).data)
        if not request.user.is_authenticated:
            return Response({'detail': 'Please sign in to post a comment.'}, status=status.HTTP_401_UNAUTHORIZED)
        body = (request.data.get('body') or '').strip()
        if not body:
            return Response({'detail': 'Comment cannot be empty.'}, status=status.HTTP_400_BAD_REQUEST)
        comment = SongComment.objects.create(song=song, user=request.user, body=body)
        return Response(SongCommentSerializer(comment).data, status=status.HTTP_201_CREATED)


class ArtistViewSet(viewsets.ModelViewSet):
    queryset = Artist.objects.all().order_by('-monthly_listeners')
    serializer_class = ArtistSerializer

    @action(detail=True, methods=['get'])
    def catalog(self, request, pk=None):
        artist = self.get_object()
        ctx = {'request': request}
        return Response({
            'artist': ArtistSerializer(artist, context=ctx).data,
            'songs': SongSerializer(artist.songs.filter(status='approved'), many=True, context=ctx).data,
            'albums': AlbumSerializer(artist.albums.all(), many=True, context=ctx).data,
            'videos': MusicVideoSerializer(artist.videos.filter(status='approved'), many=True, context=ctx).data,
        })

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def follow(self, request, pk=None):
        artist = self.get_object()
        follow_obj, created = ArtistFollow.objects.get_or_create(user=request.user, artist=artist)
        if created:
            Artist.objects.filter(pk=artist.pk).update(followers_count=F('followers_count') + 1)
            following = True
        else:
            follow_obj.delete()
            Artist.objects.filter(pk=artist.pk, followers_count__gt=0).update(followers_count=F('followers_count') - 1)
            following = False
        artist.refresh_from_db()
        return Response({'following': following, 'followers_count': artist.followers_count})


class AlbumViewSet(viewsets.ModelViewSet):
    queryset = Album.objects.select_related('artist').prefetch_related('songs').order_by('-release_date')
    serializer_class = AlbumSerializer


class MusicVideoViewSet(viewsets.ModelViewSet):
    serializer_class = MusicVideoSerializer

    def get_queryset(self):
        qs = MusicVideo.objects.filter(status='approved').select_related('artist').order_by('-release_date')
        category = self.request.query_params.get('category')
        is_gospel = self.request.query_params.get('is_gospel')
        if category and category.lower() != 'all':
            qs = qs.filter(category__icontains=category)
        if is_gospel in ('true', '1'):
            qs = qs.filter(is_gospel=True)
        return qs

    @action(detail=True, methods=['post'])
    def view(self, request, pk=None):
        video = self.get_object()
        MusicVideo.objects.filter(pk=video.pk).update(views_count=F('views_count') + 1)
        video.refresh_from_db()
        return Response({'views_count': video.views_count})


class HymnViewSet(viewsets.ModelViewSet):
    serializer_class = HymnSerializer

    def get_queryset(self):
        qs = Hymn.objects.all().order_by('number')
        q = self.request.query_params.get('search')
        collection = self.request.query_params.get('collection')
        if q:
            if q.isdigit():
                qs = qs.filter(Q(number=int(q)) | Q(title__icontains=q))
            else:
                qs = qs.filter(
                    Q(title__icontains=q) |
                    Q(first_line__icontains=q) |
                    Q(composer__icontains=q) |
                    Q(lyrics__icontains=q)
                )
        if collection and collection.lower() != 'all':
            qs = qs.filter(collection__icontains=collection)
        return qs


class NewsArticleViewSet(viewsets.ModelViewSet):
    serializer_class = NewsArticleSerializer

    def get_queryset(self):
        qs = NewsArticle.objects.filter(status='published').order_by('-published_at')
        category = self.request.query_params.get('category')
        if category and category.lower() != 'all':
            qs = qs.filter(category__icontains=category)
        return qs


class EventViewSet(viewsets.ModelViewSet):
    queryset = Event.objects.filter(status='published').order_by('event_date')
    serializer_class = EventSerializer

    @action(detail=True, methods=['post'])
    def buy_ticket(self, request, pk=None):
        event = self.get_object()
        tier_name = request.data.get('tier_name', 'Regular')
        quantity = int(request.data.get('quantity', 1))
        unit_price = event.ticket_price_ngn
        for tier in (event.ticket_tiers or []):
            if tier.get('name') == tier_name:
                unit_price = int(tier.get('price', unit_price))
                break
        ticket = EventTicket.objects.create(
            event=event,
            user=request.user if request.user.is_authenticated else None,
            buyer_name=request.data.get('buyer_name') or (request.user.username if request.user.is_authenticated else 'Choicy Guest'),
            buyer_email=request.data.get('buyer_email') or (request.user.email if request.user.is_authenticated else 'guest@choicymusic.com'),
            tier_name=tier_name,
            quantity=quantity,
            total_amount_ngn=unit_price * quantity,
            ticket_code=f"CHY-{uuid.uuid4().hex[:8].upper()}",
            payment_status='verified',
        )
        return Response(EventTicketSerializer(ticket).data, status=status.HTTP_201_CREATED)


class PlaylistViewSet(viewsets.ModelViewSet):
    serializer_class = PlaylistSerializer

    def get_queryset(self):
        if self.request.user.is_authenticated:
            return Playlist.objects.filter(Q(is_public=True) | Q(owner=self.request.user)).distinct()
        return Playlist.objects.filter(is_public=True)

    def perform_create(self, serializer):
        owner = self.request.user if self.request.user.is_authenticated else None
        name = serializer.validated_data.get('name', 'My Playlist')
        serializer.save(owner=owner, slug=slugify(f"{name}-{uuid.uuid4().hex[:4]}"))

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def add_song(self, request, pk=None):
        playlist = self.get_object()
        song_id = request.data.get('song_id')
        try:
            song = Song.objects.get(pk=song_id)
            playlist.songs.add(song)
            return Response(PlaylistSerializer(playlist, context={'request': request}).data)
        except Song.DoesNotExist:
            return Response({'detail': 'Song not found'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def remove_song(self, request, pk=None):
        playlist = self.get_object()
        song_id = request.data.get('song_id')
        playlist.songs.remove(song_id)
        return Response(PlaylistSerializer(playlist, context={'request': request}).data)


class ChartsView(APIView):
    def get(self, request):
        ctx = {'request': request}
        approved = Song.objects.filter(status='approved').select_related('artist', 'album')
        return Response({
            'choicy_top_100_nigeria': SongSerializer(approved.filter(region='nigeria').order_by('-streams_count')[:20], many=True, context=ctx).data,
            'choicy_gospel_top_50': SongSerializer(approved.filter(is_gospel=True).order_by('-streams_count')[:20], many=True, context=ctx).data,
            'choicy_afrobeats_top_50': SongSerializer(approved.filter(genre__icontains='Afrobeats').order_by('-streams_count')[:20], many=True, context=ctx).data,
            'choicy_african_top_100': SongSerializer(approved.filter(region__in=['nigeria', 'africa']).order_by('-streams_count')[:20], many=True, context=ctx).data,
            'choicy_international_top_50': SongSerializer(approved.filter(region='international').order_by('-streams_count')[:20], many=True, context=ctx).data,
        })


class GlobalSearchView(APIView):
    def get(self, request):
        q = request.query_params.get('q', '').strip()
        ctx = {'request': request}
        if not q:
            return Response({'songs': [], 'artists': [], 'albums': [], 'videos': [], 'hymns': [], 'news': [], 'events': [], 'playlists': []})
        return Response({
            'songs': SongSerializer(Song.objects.filter(status='approved').filter(Q(title__icontains=q) | Q(artist__stage_name__icontains=q) | Q(genre__icontains=q) | Q(lyrics_text__icontains=q))[:10], many=True, context=ctx).data,
            'artists': ArtistSerializer(Artist.objects.filter(Q(stage_name__icontains=q) | Q(primary_genre__icontains=q))[:8], many=True, context=ctx).data,
            'albums': AlbumSerializer(Album.objects.filter(Q(title__icontains=q) | Q(artist__stage_name__icontains=q))[:8], many=True, context=ctx).data,
            'videos': MusicVideoSerializer(MusicVideo.objects.filter(Q(title__icontains=q) | Q(artist__stage_name__icontains=q))[:6], many=True, context=ctx).data,
            'hymns': HymnSerializer(Hymn.objects.filter(Q(title__icontains=q) | Q(first_line__icontains=q) | Q(composer__icontains=q))[:8], many=True, context=ctx).data,
            'news': NewsArticleSerializer(NewsArticle.objects.filter(Q(title__icontains=q) | Q(summary__icontains=q))[:6], many=True, context=ctx).data,
            'events': EventSerializer(Event.objects.filter(Q(title__icontains=q) | Q(location__icontains=q))[:6], many=True, context=ctx).data,
            'playlists': PlaylistSerializer(Playlist.objects.filter(is_public=True, name__icontains=q)[:6], many=True, context=ctx).data,
        })


class ArtistPortalView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def _get_artist(self, user):
        if hasattr(user, 'artist_profile'):
            return user.artist_profile
        if user.role in ('artist', 'admin') or user.is_superuser:
            artist, _ = Artist.objects.get_or_create(
                user=user,
                defaults={'stage_name': user.first_name or user.username, 'country': user.country or 'Nigeria', 'state_city': user.state_city or 'Lagos'}
            )
            return artist
        return None

    def get(self, request):
        artist = self._get_artist(request.user)
        if not artist:
            return Response({'detail': 'Artist account required.'}, status=status.HTTP_403_FORBIDDEN)
        ctx = {'request': request}
        songs = Song.objects.filter(artist=artist).order_by('-created_at')
        agg = songs.aggregate(
            total_streams=Sum('streams_count'),
            total_downloads=Sum('downloads_count'),
            total_likes=Sum('likes_count'),
        )
        campaigns = PromotionCampaign.objects.filter(user=request.user).order_by('-created_at')
        return Response({
            'artist': ArtistSerializer(artist, context=ctx).data,
            'songs': SongSerializer(songs, many=True, context=ctx).data,
            'campaigns': PromotionCampaignSerializer(campaigns, many=True).data,
            'stats': {
                'total_songs': songs.count(),
                'total_albums': artist.albums.count(),
                'total_videos': artist.videos.count(),
                'total_streams': agg['total_streams'] or 0,
                'total_downloads': agg['total_downloads'] or 0,
                'total_likes': agg['total_likes'] or 0,
                'followers': artist.followers_count,
            }
        })

    def post(self, request):
        artist = self._get_artist(request.user)
        if not artist:
            return Response({'detail': 'Artist account required.'}, status=status.HTTP_403_FORBIDDEN)

        title = request.data.get('title')
        if not title:
            return Response({'detail': 'Song title is required'}, status=status.HTTP_400_BAD_REQUEST)

        song = Song.objects.create(
            title=title,
            slug=slugify(f"{artist.stage_name}-{title}-{uuid.uuid4().hex[:4]}"),
            artist=artist,
            genre=request.data.get('genre', 'Afrobeats'),
            region=request.data.get('region', 'nigeria'),
            release_type=request.data.get('release_type', 'single'),
            cover_url=request.data.get('cover_url', artist.avatar_url or ''),
            audio_file=request.FILES.get('audio_file'),
            audio_url=request.data.get('audio_url', ''),
            release_date=request.data.get('release_date') or date.today(),
            description=request.data.get('description', ''),
            lyrics_text=request.data.get('lyrics_text', ''),
            is_gospel=str(request.data.get('is_gospel', 'false')).lower() == 'true',
            is_download_authorized=str(request.data.get('is_download_authorized', 'true')).lower() == 'true',
            copyright_declared=str(request.data.get('copyright_declared', 'true')).lower() == 'true',
            status='pending',
        )
        return Response(SongSerializer(song, context={'request': request}).data, status=status.HTTP_201_CREATED)


class LabelDashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def _get_label(self, user):
        label = RecordLabel.objects.filter(owner=user).first()
        if not label and (user.role == 'admin' or user.is_superuser):
            label = RecordLabel.objects.first()
        if not label and user.role == 'label':
            label = RecordLabel.objects.create(
                owner=user,
                name=user.first_name or f"{user.username} Records",
                slug=slugify(f"{user.username}-records-{uuid.uuid4().hex[:4]}"),
                country=user.country or 'Nigeria',
                location=user.state_city or 'Lagos',
            )
        return label

    def get(self, request):
        if request.user.role not in ('label', 'admin') and not request.user.is_superuser:
            return Response({'detail': 'Record Label account required.'}, status=status.HTTP_403_FORBIDDEN)
        label = self._get_label(request.user)
        if not label:
            return Response({'label': None, 'artists': [], 'songs': [], 'campaigns': [], 'stats': {}})
        ctx = {'request': request}
        roster = Artist.objects.filter(label=label).order_by('-monthly_listeners')
        songs = Song.objects.filter(artist__in=roster).select_related('artist', 'album').order_by('-created_at')
        agg = songs.aggregate(
            streams=Sum('streams_count'),
            downloads=Sum('downloads_count'),
            likes=Sum('likes_count'),
        )
        followers = roster.aggregate(f=Sum('followers_count'))['f'] or 0
        campaigns = PromotionCampaign.objects.filter(user=request.user).order_by('-created_at')
        spent = campaigns.aggregate(s=Sum('amount_paid_ngn'))['s'] or 0
        return Response({
            'label': RecordLabelSerializer(label).data,
            'artists': ArtistSerializer(roster, many=True, context=ctx).data,
            'songs': SongSerializer(songs, many=True, context=ctx).data,
            'campaigns': PromotionCampaignSerializer(campaigns, many=True).data,
            'stats': {
                'roster_count': roster.count(),
                'total_releases': songs.count(),
                'total_streams': agg['streams'] or 0,
                'total_downloads': agg['downloads'] or 0,
                'total_likes': agg['likes'] or 0,
                'total_followers': followers,
                'total_spent_ngn': spent,
            }
        })

    def post(self, request):
        if request.user.role not in ('label', 'admin') and not request.user.is_superuser:
            return Response({'detail': 'Record Label account required.'}, status=status.HTTP_403_FORBIDDEN)
        label = self._get_label(request.user)
        action_type = request.data.get('action', 'add_artist')

        if action_type == 'upload_song':
            artist_id = request.data.get('artist_id')
            try:
                artist = Artist.objects.get(pk=artist_id, label=label)
            except Artist.DoesNotExist:
                return Response(
                    {'detail': 'Artist not found in your Record Label roster.'},
                    status=status.HTTP_403_FORBIDDEN
                )
            title = request.data.get('title')
            if not title:
                return Response({'detail': 'Song title is required.'}, status=status.HTTP_400_BAD_REQUEST)
            song = Song.objects.create(
                title=title,
                slug=slugify(f"{artist.stage_name}-{title}-{uuid.uuid4().hex[:4]}"),
                artist=artist,
                genre=request.data.get('genre', artist.primary_genre or 'Afrobeats'),
                region=request.data.get('region', 'nigeria'),
                release_type=request.data.get('release_type', 'single'),
                cover_url=request.data.get('cover_url') or artist.avatar_url or '',
                audio_file=request.FILES.get('audio_file'),
                audio_url=request.data.get('audio_url', ''),
                release_date=request.data.get('release_date') or date.today(),
                description=request.data.get('description', ''),
                lyrics_text=request.data.get('lyrics_text', ''),
                is_gospel=str(request.data.get('is_gospel', 'false')).lower() == 'true',
                is_download_authorized=str(request.data.get('is_download_authorized', 'true')).lower() == 'true',
                copyright_declared=str(request.data.get('copyright_declared', 'true')).lower() == 'true',
                status='pending',
            )
            return Response(SongSerializer(song, context={'request': request}).data, status=status.HTTP_201_CREATED)

        if action_type == 'update_label':
            for field in ('name', 'description', 'location', 'country', 'website'):
                if field in request.data:
                    setattr(label, field, request.data[field])
            label.save()
            return Response(RecordLabelSerializer(label).data)

        stage_name = request.data.get('stage_name')
        if not stage_name:
            return Response({'detail': 'Stage name is required'}, status=status.HTTP_400_BAD_REQUEST)
        artist = Artist.objects.create(
            label=label,
            stage_name=stage_name,
            slug=slugify(f"{stage_name}-{uuid.uuid4().hex[:4]}"),
            primary_genre=request.data.get('primary_genre', 'Afrobeats'),
            country=request.data.get('country', label.country or 'Nigeria'),
            state_city=request.data.get('state_city', label.location or 'Lagos'),
            bio=request.data.get('bio', f"{stage_name} signed under {label.name}."),
            avatar_url=request.data.get('avatar_url') or 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&q=80',
        )
        return Response(ArtistSerializer(artist).data, status=status.HTTP_201_CREATED)


class AdvertiserDashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if request.user.role not in ('advertiser', 'admin') and not request.user.is_superuser:
            return Response({'detail': 'Advertiser account required.'}, status=status.HTTP_403_FORBIDDEN)
        packages = PromotionPackage.objects.filter(target_type='advertiser')
        campaigns = PromotionCampaign.objects.filter(user=request.user).order_by('-created_at')
        return Response({
            'packages': PromotionPackageSerializer(packages, many=True).data,
            'campaigns': PromotionCampaignSerializer(campaigns, many=True).data,
        })


class OrganiserDashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if request.user.role not in ('organiser', 'admin') and not request.user.is_superuser:
            return Response({'detail': 'Event Organiser account required.'}, status=status.HTTP_403_FORBIDDEN)
        events = Event.objects.filter(organiser=request.user) if request.user.role == 'organiser' else Event.objects.all()
        tickets = EventTicket.objects.filter(event__in=events).order_by('-created_at')
        rev = tickets.aggregate(total=Sum('total_amount_ngn'))['total'] or 0
        return Response({
            'events': EventSerializer(events, many=True).data,
            'tickets': EventTicketSerializer(tickets[:20], many=True).data,
            'total_revenue_ngn': rev,
        })

    def post(self, request):
        if request.user.role not in ('organiser', 'admin') and not request.user.is_superuser:
            return Response({'detail': 'Event Organiser account required.'}, status=status.HTTP_403_FORBIDDEN)
        title = request.data.get('title')
        venue = request.data.get('venue')
        location = request.data.get('location')
        if not (title and venue and location):
            return Response({'detail': 'Title, venue, and location are required.'}, status=status.HTTP_400_BAD_REQUEST)
        from django.utils import timezone
        price = int(request.data.get('ticket_price_ngn', 10000))
        ev = Event.objects.create(
            organiser=request.user,
            title=title,
            slug=slugify(f"{title}-{uuid.uuid4().hex[:4]}"),
            category=request.data.get('category', 'Gospel Concerts'),
            venue=venue,
            location=location,
            event_date=timezone.now() + timedelta(days=30),
            banner_url='https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=700&q=80',
            description=request.data.get('description', f"Live at {venue}, {location}"),
            ticket_price_ngn=price,
            ticket_tiers=[{'name': 'Regular', 'price': price}, {'name': 'VIP', 'price': price * 3}],
        )
        return Response(EventSerializer(ev).data, status=status.HTTP_201_CREATED)


class PromotionMarketplaceView(APIView):
    def get(self, request):
        packages = PromotionPackage.objects.all()
        campaigns = PromotionCampaign.objects.all().order_by('-created_at')[:15]
        return Response({
            'packages': PromotionPackageSerializer(packages, many=True).data,
            'campaigns': PromotionCampaignSerializer(campaigns, many=True).data,
        })

    def post(self, request):
        if not request.user.is_authenticated:
            return Response({'detail': 'Please sign in to purchase a promotional or advertising package.'}, status=status.HTTP_401_UNAUTHORIZED)
        pkg_id = request.data.get('package_id')
        try:
            pkg = PromotionPackage.objects.get(pk=pkg_id)
        except PromotionPackage.DoesNotExist:
            return Response({'detail': 'Package not found'}, status=status.HTTP_404_NOT_FOUND)

        song_id = request.data.get('song_id')
        song = Song.objects.filter(pk=song_id).first() if song_id else None
        campaign = PromotionCampaign.objects.create(
            user=request.user,
            package=pkg,
            song=song,
            title=request.data.get('title', f"{pkg.name} Campaign"),
            placement=request.data.get('placement', 'Homepage Featured'),
            status='active',
            impressions=1250,
            clicks=140,
            amount_paid_ngn=pkg.price_ngn,
            payment_reference=f"PSK-{uuid.uuid4().hex[:10].upper()}",
        )
        return Response(PromotionCampaignSerializer(campaign).data, status=status.HTTP_201_CREATED)


class AdminOverviewView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        ctx = {'request': request}
        pending = Song.objects.filter(status='pending').select_related('artist')
        total_streams = Song.objects.aggregate(s=Sum('streams_count'))['s'] or 0
        total_downloads = Song.objects.aggregate(d=Sum('downloads_count'))['d'] or 0
        promo_rev = PromotionCampaign.objects.aggregate(r=Sum('amount_paid_ngn'))['r'] or 0
        ticket_rev = EventTicket.objects.aggregate(r=Sum('total_amount_ngn'))['r'] or 0
        return Response({
            'stats': {
                'total_users': User.objects.count(),
                'total_artists': Artist.objects.count(),
                'total_labels': RecordLabel.objects.count(),
                'total_songs': Song.objects.count(),
                'total_albums': Album.objects.count(),
                'total_videos': MusicVideo.objects.count(),
                'total_hymns': Hymn.objects.count(),
                'total_articles': NewsArticle.objects.count(),
                'total_streams': total_streams,
                'total_downloads': total_downloads,
                'active_campaigns': PromotionCampaign.objects.filter(status='active').count(),
                'promo_revenue_ngn': promo_rev,
                'ticket_revenue_ngn': ticket_rev,
                'total_revenue_ngn': promo_rev + ticket_rev,
            },
            'pending_songs': SongSerializer(pending, many=True, context=ctx).data,
            'users': UserSerializer(User.objects.order_by('-id')[:30], many=True).data,
            'artists': ArtistSerializer(Artist.objects.order_by('-id')[:20], many=True).data,
            'campaigns': PromotionCampaignSerializer(PromotionCampaign.objects.order_by('-created_at')[:15], many=True).data,
            'tickets': EventTicketSerializer(EventTicket.objects.order_by('-created_at')[:15], many=True).data,
            'support_tickets': SupportTicketSerializer(SupportTicket.objects.order_by('-created_at')[:20], many=True).data,
        })

    def post(self, request):
        action_type = request.data.get('action')
        if action_type in ('approve', 'reject'):
            song_id = request.data.get('song_id')
            try:
                song = Song.objects.get(pk=song_id)
            except Song.DoesNotExist:
                return Response({'detail': 'Song not found'}, status=status.HTTP_404_NOT_FOUND)
            song.status = 'approved' if action_type == 'approve' else 'rejected'
            song.save()
            return Response({'id': song.id, 'status': song.status})

        if action_type in ('suspend_user', 'activate_user', 'change_role'):
            user_id = request.data.get('user_id')
            try:
                u = User.objects.get(pk=user_id)
            except User.DoesNotExist:
                return Response({'detail': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
            if action_type == 'suspend_user':
                u.is_active = False
            elif action_type == 'activate_user':
                u.is_active = True
            elif action_type == 'change_role' and request.data.get('role'):
                u.role = request.data.get('role')
            u.save()
            return Response(UserSerializer(u).data)

        if action_type == 'verify_artist':
            artist_id = request.data.get('artist_id')
            artist = Artist.objects.get(pk=artist_id)
            artist.is_verified = not artist.is_verified
            artist.save()
            return Response({'id': artist.id, 'is_verified': artist.is_verified})

        if action_type == 'publish_news':
            title = request.data.get('title')
            summary = request.data.get('summary')
            if not title or not summary:
                return Response({'detail': 'Title and summary are required.'}, status=status.HTTP_400_BAD_REQUEST)
            article = NewsArticle.objects.create(
                title=title,
                slug=slugify(f"{title}-{uuid.uuid4().hex[:4]}")[:80],
                category=request.data.get('category', 'Nigerian Music News'),
                author_name=request.user.first_name or request.user.username,
                featured_image=request.data.get('featured_image') or 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=700&q=80',
                summary=summary,
                content=request.data.get('content') or summary,
            )
            return Response(NewsArticleSerializer(article).data, status=status.HTTP_201_CREATED)

        if action_type == 'resolve_ticket':
            ticket_id = request.data.get('ticket_id')
            t = SupportTicket.objects.get(pk=ticket_id)
            t.status = 'resolved'
            t.save()
            return Response({'id': t.id, 'status': t.status})

        return Response({'detail': 'Unknown action'}, status=status.HTTP_400_BAD_REQUEST)


class SupportTicketView(APIView):
    def post(self, request):
        serializer = SupportTicketSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user if request.user.is_authenticated else None)
            return Response({'detail': 'Support / Copyright ticket submitted. Our team will respond shortly.'}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class NewsletterView(APIView):
    def post(self, request):
        serializer = NewsletterSubscriberSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({'detail': 'Subscribed to Choicy Music newsletter!'}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ListeningHistoryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        history = ListeningHistory.objects.filter(user=request.user).select_related('song', 'song__artist').order_by('-played_at')[:30]
        return Response(ListeningHistorySerializer(history, many=True, context={'request': request}).data)

    def delete(self, request):
        ListeningHistory.objects.filter(user=request.user).delete()
        return Response({'detail': 'Listening history cleared.'})
