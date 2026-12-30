from django.contrib import admin
from .models import (
    Album, Artist, Category, Event, EventTicket, Hymn, MusicVideo,
    NewsArticle, NewsletterSubscriber, Playlist, PromotionCampaign,
    PromotionPackage, RecordLabel, Song, User
)

admin.site.register([
    User, Category, RecordLabel, Artist, Album, Song, MusicVideo,
    Hymn, NewsArticle, Event, EventTicket, Playlist,
    PromotionPackage, PromotionCampaign, NewsletterSubscriber
])
