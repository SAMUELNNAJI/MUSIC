from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils.text import slugify


class User(AbstractUser):
    ROLE_CHOICES = [
        ('listener', 'Listener'),
        ('artist', 'Artist'),
        ('label', 'Record Label'),
        ('advertiser', 'Advertiser'),
        ('organiser', 'Event Organiser'),
        ('editor', 'Editor'),
        ('admin', 'Administrator'),
    ]
    TIER_CHOICES = [
        ('free', 'Free Listener'),
        ('premium_listener', 'Choicy Premium Listener'),
        ('artist_pro', 'Artist Professional'),
        ('label_business', 'Business / Record Label'),
    ]
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='listener')
    subscription_tier = models.CharField(max_length=30, choices=TIER_CHOICES, default='free')
    phone = models.CharField(max_length=30, blank=True)
    country = models.CharField(max_length=80, default='Nigeria')
    state_city = models.CharField(max_length=100, blank=True)
    avatar_url = models.URLField(blank=True)

    def __str__(self):
        return f"{self.username} ({self.role})"


class Category(models.Model):
    KIND_CHOICES = [
        ('genre', 'Music Genre'),
        ('news', 'News Category'),
        ('video', 'Video Category'),
        ('event', 'Event Category'),
    ]
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)
    kind = models.CharField(max_length=20, choices=KIND_CHOICES, default='genre')
    description = models.TextField(blank=True)

    class Meta:
        verbose_name_plural = 'Categories'

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.name} ({self.kind})"


class RecordLabel(models.Model):
    owner = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='labels')
    name = models.CharField(max_length=150)
    slug = models.SlugField(unique=True)
    logo_url = models.URLField(blank=True)
    description = models.TextField(blank=True)
    country = models.CharField(max_length=80, default='Nigeria')
    location = models.CharField(max_length=120, blank=True)
    website = models.URLField(blank=True)
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Artist(models.Model):
    user = models.OneToOneField(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='artist_profile')
    label = models.ForeignKey(RecordLabel, on_delete=models.SET_NULL, null=True, blank=True, related_name='artists')
    stage_name = models.CharField(max_length=150)
    legal_name = models.CharField(max_length=150, blank=True)
    slug = models.SlugField(unique=True)
    bio = models.TextField(blank=True)
    country = models.CharField(max_length=80, default='Nigeria')
    state_city = models.CharField(max_length=100, blank=True)
    primary_genre = models.CharField(max_length=80, default='Afrobeats')
    avatar_url = models.URLField(blank=True)
    cover_url = models.URLField(blank=True)
    is_verified = models.BooleanField(default=False)
    is_featured = models.BooleanField(default=False)
    followers_count = models.PositiveIntegerField(default=0)
    monthly_listeners = models.PositiveIntegerField(default=0)
    social_links = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.stage_name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.stage_name


class Album(models.Model):
    RELEASE_TYPES = [
        ('single', 'Single'),
        ('album', 'Album'),
        ('ep', 'EP'),
        ('mixtape', 'Mixtape'),
        ('dj_mix', 'DJ Mix'),
        ('compilation', 'Compilation'),
        ('live', 'Live Recording'),
    ]
    REGION_CHOICES = [
        ('nigeria', 'Nigeria'),
        ('africa', 'Africa'),
        ('international', 'International'),
    ]
    title = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    artist = models.ForeignKey(Artist, on_delete=models.CASCADE, related_name='albums')
    release_type = models.CharField(max_length=20, choices=RELEASE_TYPES, default='album')
    genre = models.CharField(max_length=80, default='Afrobeats')
    region = models.CharField(max_length=20, choices=REGION_CHOICES, default='nigeria')
    cover_url = models.URLField(blank=True)
    release_date = models.DateField()
    description = models.TextField(blank=True)
    is_featured = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(f"{self.artist.stage_name}-{self.title}")
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.title} - {self.artist.stage_name}"


class Song(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending Approval'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]
    REGION_CHOICES = [
        ('nigeria', 'Nigeria'),
        ('africa', 'Africa'),
        ('international', 'International'),
    ]
    title = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    artist = models.ForeignKey(Artist, on_delete=models.CASCADE, related_name='songs')
    album = models.ForeignKey(Album, on_delete=models.SET_NULL, null=True, blank=True, related_name='songs')
    featuring = models.CharField(max_length=200, blank=True)
    genre = models.CharField(max_length=80, default='Afrobeats')
    region = models.CharField(max_length=20, choices=REGION_CHOICES, default='nigeria')
    release_type = models.CharField(max_length=20, default='single')
    audio_file = models.FileField(upload_to='audio/', null=True, blank=True)
    audio_url = models.URLField(blank=True)
    cover_url = models.URLField(blank=True)
    duration_seconds = models.PositiveIntegerField(default=180)
    release_date = models.DateField()
    description = models.TextField(blank=True)
    lyrics_text = models.TextField(blank=True)
    is_gospel = models.BooleanField(default=False)
    is_download_authorized = models.BooleanField(default=True)
    is_sponsored = models.BooleanField(default=False)
    is_featured = models.BooleanField(default=False)
    is_editors_choice = models.BooleanField(default=False)
    copyright_declared = models.BooleanField(default=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='approved')
    streams_count = models.PositiveIntegerField(default=0)
    downloads_count = models.PositiveIntegerField(default=0)
    likes_count = models.PositiveIntegerField(default=0)
    shares_count = models.PositiveIntegerField(default=0)
    chart_rank = models.PositiveIntegerField(null=True, blank=True)
    prev_chart_rank = models.PositiveIntegerField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(f"{self.artist.stage_name}-{self.title}")
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.title} - {self.artist.stage_name}"


class MusicVideo(models.Model):
    VIDEO_TYPES = [
        ('official', 'Official Video'),
        ('live', 'Live Performance'),
        ('acoustic', 'Acoustic'),
        ('concert', 'Concert'),
    ]
    title = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    artist = models.ForeignKey(Artist, on_delete=models.CASCADE, related_name='videos')
    song = models.ForeignKey(Song, on_delete=models.SET_NULL, null=True, blank=True, related_name='videos')
    category = models.CharField(max_length=80, default='Afrobeats')
    region = models.CharField(max_length=20, default='nigeria')
    video_type = models.CharField(max_length=20, choices=VIDEO_TYPES, default='official')
    is_gospel = models.BooleanField(default=False)
    thumbnail_url = models.URLField(blank=True)
    video_url = models.URLField(blank=True)
    duration_seconds = models.PositiveIntegerField(default=210)
    description = models.TextField(blank=True)
    release_date = models.DateField()
    views_count = models.PositiveIntegerField(default=0)
    status = models.CharField(max_length=20, default='approved')
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(f"{self.artist.stage_name}-{self.title}-video")
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


class Hymn(models.Model):
    number = models.PositiveIntegerField()
    title = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    first_line = models.CharField(max_length=255)
    composer = models.CharField(max_length=150, blank=True)
    collection = models.CharField(max_length=150, default='Choicy Classic Hymnal')
    lyrics = models.TextField()
    audio_url = models.URLField(blank=True)
    audio_file = models.FileField(upload_to='hymns/', null=True, blank=True)
    is_copyrighted = models.BooleanField(default=False)
    views_count = models.PositiveIntegerField(default=0)

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(f"hymn-{self.number}-{self.title}")
        super().save(*args, **kwargs)

    def __str__(self):
        return f"#{self.number} - {self.title}"


class NewsArticle(models.Model):
    title = models.CharField(max_length=250)
    slug = models.SlugField(unique=True)
    category = models.CharField(max_length=100, default='Nigerian Music News')
    author_name = models.CharField(max_length=120, default='Choicy Editorial')
    featured_image = models.URLField(blank=True)
    caption = models.CharField(max_length=255, blank=True)
    summary = models.TextField()
    content = models.TextField()
    tags = models.JSONField(default=list, blank=True)
    is_featured = models.BooleanField(default=False)
    is_sponsored = models.BooleanField(default=False)
    views_count = models.PositiveIntegerField(default=0)
    published_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, default='published')

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)[:80]
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


class Event(models.Model):
    title = models.CharField(max_length=220)
    slug = models.SlugField(unique=True)
    organiser = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='events')
    category = models.CharField(max_length=100, default='Gospel Concerts')
    venue = models.CharField(max_length=200)
    location = models.CharField(max_length=150)
    event_date = models.DateTimeField()
    banner_url = models.URLField(blank=True)
    description = models.TextField()
    ticket_price_ngn = models.PositiveIntegerField(default=5000)
    ticket_tiers = models.JSONField(default=list, blank=True)
    is_featured = models.BooleanField(default=False)
    status = models.CharField(max_length=20, default='published')

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)[:80]
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


class EventTicket(models.Model):
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='tickets')
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    buyer_name = models.CharField(max_length=150)
    buyer_email = models.EmailField()
    tier_name = models.CharField(max_length=80, default='Regular')
    quantity = models.PositiveIntegerField(default=1)
    total_amount_ngn = models.PositiveIntegerField()
    ticket_code = models.CharField(max_length=40, unique=True)
    payment_status = models.CharField(max_length=20, default='verified')
    created_at = models.DateTimeField(auto_now_add=True)


class Playlist(models.Model):
    name = models.CharField(max_length=150)
    slug = models.SlugField(unique=True)
    owner = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True, related_name='playlists')
    description = models.TextField(blank=True)
    cover_url = models.URLField(blank=True)
    is_public = models.BooleanField(default=True)
    is_official = models.BooleanField(default=False)
    songs = models.ManyToManyField(Song, blank=True, related_name='playlists')
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class UserLike(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='likes')
    song = models.ForeignKey(Song, on_delete=models.CASCADE, related_name='user_likes')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'song')


class ArtistFollow(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='following')
    artist = models.ForeignKey(Artist, on_delete=models.CASCADE, related_name='followers')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'artist')


class ListeningHistory(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='listening_history')
    song = models.ForeignKey(Song, on_delete=models.CASCADE)
    played_at = models.DateTimeField(auto_now_add=True)


class PromotionPackage(models.Model):
    TARGET_CHOICES = [
        ('artist', 'Artist Promotion'),
        ('advertiser', 'Business Advertising'),
    ]
    name = models.CharField(max_length=150)
    slug = models.SlugField(unique=True)
    target_type = models.CharField(max_length=20, choices=TARGET_CHOICES, default='artist')
    price_ngn = models.PositiveIntegerField()
    duration_days = models.PositiveIntegerField(default=7)
    deliverables = models.JSONField(default=list)
    description = models.TextField()

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.name} (₦{self.price_ngn:,})"


class PromotionCampaign(models.Model):
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    package = models.ForeignKey(PromotionPackage, on_delete=models.CASCADE)
    song = models.ForeignKey(Song, on_delete=models.SET_NULL, null=True, blank=True)
    title = models.CharField(max_length=200)
    placement = models.CharField(max_length=100, default='Homepage Hero')
    status = models.CharField(max_length=20, default='active')
    impressions = models.PositiveIntegerField(default=0)
    clicks = models.PositiveIntegerField(default=0)
    amount_paid_ngn = models.PositiveIntegerField()
    payment_reference = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)


class NewsletterSubscriber(models.Model):
    email = models.EmailField(unique=True)
    created_at = models.DateTimeField(auto_now_add=True)


class SongComment(models.Model):
    song = models.ForeignKey(Song, on_delete=models.CASCADE, related_name='comments')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='song_comments')
    body = models.TextField()
    is_approved = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} on {self.song.title}"


class SupportTicket(models.Model):
    TICKET_TYPES = [
        ('support', 'General Support'),
        ('copyright', 'Copyright / Takedown'),
        ('business', 'Business / Advertising'),
    ]
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    name = models.CharField(max_length=120)
    email = models.EmailField()
    ticket_type = models.CharField(max_length=20, choices=TICKET_TYPES, default='support')
    subject = models.CharField(max_length=200)
    message = models.TextField()
    status = models.CharField(max_length=20, default='open')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"[{self.ticket_type}] {self.subject}"
