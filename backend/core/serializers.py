from django.contrib.auth import get_user_model
from rest_framework import serializers
from .models import (
    Album, Artist, Category, Event, EventTicket, Hymn, ListeningHistory,
    MusicVideo, NewsArticle, NewsletterSubscriber, Playlist, PromotionCampaign,
    PromotionPackage, RecordLabel, Song, SongComment, SupportTicket
)

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'role', 'is_superuser', 'subscription_tier', 'phone', 'country', 'state_city', 'avatar_url'
        ]


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'first_name', 'last_name', 'role', 'country', 'state_city', 'phone']

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        if user.role == 'artist':
            Artist.objects.get_or_create(
                user=user,
                defaults={
                    'stage_name': user.first_name or user.username,
                    'country': user.country or 'Nigeria',
                    'state_city': user.state_city or 'Lagos',
                }
            )
        return user


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = '__all__'


class RecordLabelSerializer(serializers.ModelSerializer):
    class Meta:
        model = RecordLabel
        fields = '__all__'


class ArtistSerializer(serializers.ModelSerializer):
    label_name = serializers.CharField(source='label.name', read_only=True)

    class Meta:
        model = Artist
        fields = [
            'id', 'stage_name', 'legal_name', 'slug', 'bio', 'country', 'state_city',
            'primary_genre', 'avatar_url', 'cover_url', 'is_verified', 'is_featured',
            'followers_count', 'monthly_listeners', 'social_links', 'label', 'label_name'
        ]
        read_only_fields = ['slug', 'followers_count', 'monthly_listeners']


class SongSerializer(serializers.ModelSerializer):
    artist_name = serializers.CharField(source='artist.stage_name', read_only=True)
    artist_slug = serializers.CharField(source='artist.slug', read_only=True)
    artist_verified = serializers.BooleanField(source='artist.is_verified', read_only=True)
    album_title = serializers.CharField(source='album.title', read_only=True)
    playable_audio_url = serializers.SerializerMethodField()

    class Meta:
        model = Song
        fields = [
            'id', 'title', 'slug', 'artist', 'artist_name', 'artist_slug', 'artist_verified',
            'album', 'album_title', 'featuring', 'genre', 'region', 'release_type',
            'audio_url', 'playable_audio_url', 'cover_url', 'duration_seconds', 'release_date',
            'description', 'lyrics_text', 'is_gospel', 'is_download_authorized',
            'is_sponsored', 'is_featured', 'is_editors_choice', 'status',
            'streams_count', 'downloads_count', 'likes_count', 'shares_count',
            'chart_rank', 'prev_chart_rank'
        ]

    def get_playable_audio_url(self, obj):
        request = self.context.get('request')
        if obj.audio_file:
            url = obj.audio_file.url
            return request.build_absolute_uri(url) if request else url
        return obj.audio_url


class AlbumSerializer(serializers.ModelSerializer):
    artist_name = serializers.CharField(source='artist.stage_name', read_only=True)
    artist_slug = serializers.CharField(source='artist.slug', read_only=True)
    songs = SongSerializer(many=True, read_only=True)

    class Meta:
        model = Album
        fields = [
            'id', 'title', 'slug', 'artist', 'artist_name', 'artist_slug',
            'release_type', 'genre', 'region', 'cover_url', 'release_date',
            'description', 'is_featured', 'songs'
        ]
        read_only_fields = ['slug']


class MusicVideoSerializer(serializers.ModelSerializer):
    artist_name = serializers.CharField(source='artist.stage_name', read_only=True)

    class Meta:
        model = MusicVideo
        fields = '__all__'


class HymnSerializer(serializers.ModelSerializer):
    playable_audio_url = serializers.SerializerMethodField()

    class Meta:
        model = Hymn
        fields = [
            'id', 'number', 'title', 'slug', 'first_line', 'composer',
            'collection', 'lyrics', 'audio_url', 'playable_audio_url',
            'is_copyrighted', 'views_count'
        ]

    def get_playable_audio_url(self, obj):
        request = self.context.get('request')
        if obj.audio_file:
            url = obj.audio_file.url
            return request.build_absolute_uri(url) if request else url
        return obj.audio_url


class NewsArticleSerializer(serializers.ModelSerializer):
    class Meta:
        model = NewsArticle
        fields = '__all__'


class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = '__all__'


class EventTicketSerializer(serializers.ModelSerializer):
    event_title = serializers.CharField(source='event.title', read_only=True)

    class Meta:
        model = EventTicket
        fields = '__all__'


class PlaylistSerializer(serializers.ModelSerializer):
    owner_name = serializers.CharField(source='owner.username', read_only=True)
    songs_detail = SongSerializer(source='songs', many=True, read_only=True)
    song_count = serializers.IntegerField(source='songs.count', read_only=True)

    class Meta:
        model = Playlist
        fields = [
            'id', 'name', 'slug', 'owner', 'owner_name', 'description',
            'cover_url', 'is_public', 'is_official', 'songs', 'songs_detail',
            'song_count', 'created_at'
        ]
        read_only_fields = ['slug', 'owner', 'is_official', 'created_at']


class ListeningHistorySerializer(serializers.ModelSerializer):
    song_detail = SongSerializer(source='song', read_only=True)

    class Meta:
        model = ListeningHistory
        fields = ['id', 'song', 'song_detail', 'played_at']


class PromotionPackageSerializer(serializers.ModelSerializer):
    class Meta:
        model = PromotionPackage
        fields = '__all__'


class PromotionCampaignSerializer(serializers.ModelSerializer):
    package_name = serializers.CharField(source='package.name', read_only=True)
    song_title = serializers.CharField(source='song.title', read_only=True)

    class Meta:
        model = PromotionCampaign
        fields = '__all__'


class NewsletterSubscriberSerializer(serializers.ModelSerializer):
    class Meta:
        model = NewsletterSubscriber
        fields = ['id', 'email', 'created_at']


class SongCommentSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = SongComment
        fields = ['id', 'song', 'user', 'username', 'body', 'created_at']
        read_only_fields = ['song', 'user', 'created_at']


class SupportTicketSerializer(serializers.ModelSerializer):
    class Meta:
        model = SupportTicket
        fields = ['id', 'name', 'email', 'ticket_type', 'subject', 'message', 'status', 'created_at']
        read_only_fields = ['status', 'created_at']
