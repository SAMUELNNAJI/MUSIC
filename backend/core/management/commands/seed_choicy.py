import math
import os
import struct
import wave
from datetime import date, datetime, timedelta
from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone
from core.models import (
    Album, Artist, Category, Event, Hymn, MusicVideo, NewsArticle,
    Playlist, PromotionCampaign, PromotionPackage, RecordLabel, Song
)

User = get_user_model()


def generate_melodic_wav(filepath, base_freq=220.0, duration=18, is_gospel=False):
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    if os.path.exists(filepath):
        return
    sample_rate = 22050
    num_samples = int(sample_rate * duration)
    # Chord progression frequencies
    if is_gospel:
        progression = [
            (base_freq, base_freq * 1.25, base_freq * 1.5),
            (base_freq * 1.333, base_freq * 1.667, base_freq * 2.0),
            (base_freq * 1.125, base_freq * 1.5, base_freq * 1.875),
            (base_freq, base_freq * 1.25, base_freq * 1.5),
        ]
    else:
        progression = [
            (base_freq, base_freq * 1.2, base_freq * 1.5),
            (base_freq * 1.125, base_freq * 1.35, base_freq * 1.687),
            (base_freq * 1.333, base_freq * 1.6, base_freq * 2.0),
            (base_freq * 1.25, base_freq * 1.5, base_freq * 1.875),
        ]

    with wave.open(filepath, 'w') as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        frames = bytearray()
        for i in range(num_samples):
            t = i / sample_rate
            chord_idx = int(t // 2.25) % len(progression)
            f1, f2, f3 = progression[chord_idx]
            # Subtle rhythmic pulse
            beat = 0.72 + 0.28 * math.sin(2 * math.pi * (1.8 if not is_gospel else 0.9) * t)
            fade = min(1.0, t * 2.0, (duration - t) * 2.0)
            val = (
                0.45 * math.sin(2 * math.pi * f1 * t)
                + 0.30 * math.sin(2 * math.pi * f2 * t)
                + 0.25 * math.sin(2 * math.pi * f3 * t)
            ) * beat * fade * 0.35
            sample = max(-32767, min(32767, int(val * 32767)))
            frames.extend(struct.pack('<h', sample))
        wf.writeframes(bytes(frames))


class Command(BaseCommand):
    help = 'Seed Choicy Music database with realistic Nigerian, African, Gospel & International catalog'

    def handle(self, *args, **options):
        self.stdout.write('Seeding Choicy Music...')

        admin_user, _ = User.objects.get_or_create(
            username='choicyadmin',
            defaults={'email': 'admin@choicymusic.com', 'role': 'admin', 'is_staff': True, 'is_superuser': True}
        )
        admin_user.set_password('choicy2026')
        admin_user.save()

        demo_listener, _ = User.objects.get_or_create(
            username='listener',
            defaults={'email': 'fan@choicymusic.com', 'first_name': 'Chinedu', 'last_name': 'Okafor', 'role': 'listener', 'subscription_tier': 'premium_listener'}
        )
        demo_listener.set_password('choicy2026')
        demo_listener.save()

        label_user, _ = User.objects.get_or_create(
            username='label_1',
            defaults={'email': 'label@choicymusic.com', 'first_name': 'Choicy Sound Empire', 'role': 'label', 'subscription_tier': 'label_business'}
        )
        label_user.set_password('choicy2026')
        label_user.save()

        adv_user, _ = User.objects.get_or_create(
            username='advertiser_1',
            defaults={'email': 'ads@lagosbrands.ng', 'first_name': 'Lagos Brands Ltd', 'role': 'advertiser'}
        )
        adv_user.set_password('choicy2026')
        adv_user.save()

        org_user, _ = User.objects.get_or_create(
            username='organiser_1',
            defaults={'email': 'events@choicylive.ng', 'first_name': 'Choicy Live Events', 'role': 'organiser'}
        )
        org_user.set_password('choicy2026')
        org_user.save()

        label, _ = RecordLabel.objects.get_or_create(
            slug='choicy-sound-empire',
            defaults={
                'owner': label_user,
                'name': 'Choicy Sound Empire',
                'description': 'Premier Nigerian & Pan-African Gospel and Afrobeats record label.',
                'country': 'Nigeria',
                'location': 'Lagos, Nigeria',
                'is_verified': True,
            }
        )
        if not label.owner:
            label.owner = label_user
            label.save()

        # Categories
        for name, kind in [
            ('Gospel', 'genre'), ('Afrobeats', 'genre'), ('Afro-Gospel', 'genre'),
            ('Worship', 'genre'), ('Praise', 'genre'), ('Amapiano', 'genre'),
            ('Highlife', 'genre'), ('Hip-Hop', 'genre'), ('R&B', 'genre'), ('Pop', 'genre'),
            ('Nigerian Music News', 'news'), ('Gospel Entertainment', 'news'), ('Artist Interviews', 'news'),
        ]:
            Category.objects.get_or_create(name=name, kind=kind)

        artists_data = [
            ('Minister Kola Praise', 'Kolawole Adeyemi', 'Lagos', 'Nigeria', 'Gospel', True, True, 485000, 1250000,
             'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&q=80'),
            ('Temson Vibe', 'Temitope Balogun', 'Lagos', 'Nigeria', 'Afrobeats', True, True, 920000, 2800000,
             'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500&q=80'),
            ('Adaeze Worship', 'Adaeze Nwosu', 'Abuja', 'Nigeria', 'Worship', True, True, 610000, 1640000,
             'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=500&q=80'),
            ('Zlatan Boy', 'Olamide Baddo', 'Lagos', 'Nigeria', 'Afrobeats', True, True, 740000, 2100000,
             'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=500&q=80'),
            ('Kabelo Deep', 'Kabelo Mokoena', 'Johannesburg', 'South Africa', 'Amapiano', True, True, 530000, 1490000,
             'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&q=80'),
            ('Sarkodie Flame', 'Kwame Mensah', 'Accra', 'Ghana', 'Hip-Hop', True, False, 410000, 980000,
             'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&q=80'),
            ('Grace Note Choir', 'Grace Note Ministry', 'Port Harcourt', 'Nigeria', 'Praise', True, True, 350000, 890000,
             'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=500&q=80'),
            ('Luna Skyline', 'Elena Vance', 'London', 'United Kingdom', 'Pop', True, False, 880000, 3100000,
             'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=500&q=80'),
        ]

        artists = {}
        for idx, (stage, legal, city, country, genre, verified, featured, followers, monthly, img) in enumerate(artists_data):
            u, _ = User.objects.get_or_create(
                username=f"artist_{idx+1}",
                defaults={'email': f"artist{idx+1}@choicymusic.com", 'role': 'artist', 'country': country, 'state_city': city}
            )
            u.set_password('choicy2026')
            u.save()
            a, _ = Artist.objects.get_or_create(
                stage_name=stage,
                defaults={
                    'user': u, 'label': label, 'legal_name': legal,
                    'bio': f"{stage} is a leading {genre} voice from {city}, {country}, streaming worldwide on Choicy Music.",
                    'country': country, 'state_city': city, 'primary_genre': genre,
                    'avatar_url': img, 'cover_url': img,
                    'is_verified': verified, 'is_featured': featured,
                    'followers_count': followers, 'monthly_listeners': monthly,
                    'social_links': {'instagram': f"@{stage.lower().replace(' ', '')}", 'youtube': 'ChoicyOfficial'},
                }
            )
            artists[stage] = a

        # Albums
        albums_data = [
            ('Oceans of Grace', 'Minister Kola Praise', 'album', 'Gospel', 'nigeria', '2026-11-15',
             'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=600&q=80', True),
            ('Lagos Midnight', 'Temson Vibe', 'album', 'Afrobeats', 'nigeria', '2026-12-01',
             'https://images.unsplash.com/photo-1614613535768-56852bb394b1?w=600&q=80', True),
            ('Altar of Fire (Live)', 'Adaeze Worship', 'live', 'Worship', 'nigeria', '2026-10-20',
             'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=600&q=80', True),
            ('Soweto Sunrise EP', 'Kabelo Deep', 'ep', 'Amapiano', 'africa', '2026-11-28',
             'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&q=80', True),
            ('Blue Horizon', 'Luna Skyline', 'album', 'Pop', 'international', '2026-12-10',
             'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&q=80', False),
        ]
        albums = {}
        for title, art_name, rtype, genre, region, rdate, cov, feat in albums_data:
            alb, _ = Album.objects.get_or_create(
                title=title,
                artist=artists[art_name],
                defaults={
                    'release_type': rtype, 'genre': genre, 'region': region,
                    'cover_url': cov, 'release_date': date.fromisoformat(rdate),
                    'description': f"{title} by {art_name} — exclusively curated on Choicy Music.",
                    'is_featured': feat,
                }
            )
            albums[title] = alb

        songs_data = [
            ('Yahweh Sabaoth (Live)', 'Minister Kola Praise', 'Oceans of Grace', 'Gospel', 'nigeria', 'live', True, True, True, False, 1, 2, 1840200, 320100, 94500, 220.0,
             'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=600&q=80',
             '[Verse 1]\nHoly is Your name across the nations\nEvery knee shall bow in adoration\n\n[Chorus]\nYahweh Sabaoth, Lord of Hosts\nWe lift our hands and praise You most!'),
            ('Eko Blue Lights', 'Temson Vibe', 'Lagos Midnight', 'Afrobeats', 'nigeria', 'single', False, True, True, True, 2, 1, 2450900, 412000, 142000, 261.63,
             'https://images.unsplash.com/photo-1614613535768-56852bb394b1?w=600&q=80',
             '[Verse 1]\nCruising down Third Mainland under blue skies\nLagos city glowing when the sun dies\n\n[Chorus]\nEko blue lights, feel the rhythm tonight\nEvery dream in the city shining so bright!'),
            ('Miracle Worker', 'Adaeze Worship', 'Altar of Fire (Live)', 'Worship', 'nigeria', 'album', True, True, True, False, 3, 4, 1520000, 290000, 88200, 196.0,
             'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=600&q=80',
             '[Verse 1]\nWhen the storm was rising high\nYou spoke peace into my night\n\n[Chorus]\nYou are the Miracle Worker, Alpha and Omega!'),
            ('Amapiano Nights', 'Kabelo Deep', 'Soweto Sunrise EP', 'Amapiano', 'africa', 'ep', False, True, True, False, 4, 6, 1390000, 198000, 76400, 246.94,
             'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&q=80',
             '[Hook]\nLog drum heavy when the bass drops low\nJohannesburg to Lagos, watch the vibe grow!'),
            ('Zlatan Anthem (Omo Ologo)', 'Zlatan Boy', None, 'Afrobeats', 'nigeria', 'single', False, True, False, True, 5, 3, 1280000, 210000, 69100, 293.66,
             'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=600&q=80',
             '[Verse 1]\nStep in the building, energy 100\nFrom the trenches to the top, we never blundered!'),
            ('Hallelujah Chant', 'Grace Note Choir', None, 'Praise', 'nigeria', 'single', True, True, True, False, 6, 7, 980500, 175000, 54300, 233.08,
             'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=600&q=80',
             '[Chorus]\nHallelujah, Hallelujah\nKing of Glory we bow before Ya!'),
            ('Accra Gold', 'Sarkodie Flame', None, 'Hip-Hop', 'africa', 'single', False, True, False, False, 7, 5, 890000, 132000, 48900, 277.18,
             'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&q=80',
             '[Verse 1]\nBlack Star rising over West Coast gold\nEvery bar heavy, every story told!'),
            ('Electric Blue', 'Luna Skyline', 'Blue Horizon', 'Pop', 'international', 'album', False, False, True, False, 8, 9, 2100000, 0, 118000, 329.63,
             'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=600&q=80',
             '[Chorus]\nUnder electric blue, we are weightless\nChasing the horizon, fearless and timeless!'),
            ('Osuba Re (Afro-Gospel)', 'Minister Kola Praise', 'Oceans of Grace', 'Afro-Gospel', 'nigeria', 'album', True, True, False, True, 9, 10, 860000, 165000, 51200, 207.65,
             'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&q=80',
             '[Chorus]\nOsuba re o, Baba mi\nWe give You all the glory!'),
            ('Palm Wine Highlife', 'Temson Vibe', 'Lagos Midnight', 'Highlife', 'nigeria', 'album', False, True, False, False, 10, 8, 740000, 112000, 42100, 240.0,
             'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&q=80',
             '[Verse 1]\nGuitar strings crying sweet melody\nSunday evening by the Atlantic sea!'),
        ]

        created_songs = []
        for idx, (title, art_name, alb_name, genre, region, rtype, is_gosp, dl_auth, feat, spons, rank, prev_rank, streams, dls, likes, freq, cov, lyrics) in enumerate(songs_data):
            audio_rel = f"audio/track_{idx+1}.wav"
            audio_abs = os.path.join(settings.MEDIA_ROOT, audio_rel)
            generate_melodic_wav(audio_abs, base_freq=freq, duration=16, is_gospel=is_gosp)
            s, _ = Song.objects.get_or_create(
                title=title,
                artist=artists[art_name],
                defaults={
                    'album': albums.get(alb_name) if alb_name else None,
                    'genre': genre, 'region': region, 'release_type': rtype,
                    'audio_file': audio_rel, 'cover_url': cov,
                    'duration_seconds': 16, 'release_date': date.today() - timedelta(days=idx * 4),
                    'description': f"Stream and enjoy {title} by {art_name} on Choicy Music.",
                    'lyrics_text': lyrics, 'is_gospel': is_gosp,
                    'is_download_authorized': dl_auth, 'is_sponsored': spons,
                    'is_featured': feat, 'is_editors_choice': idx < 4,
                    'status': 'approved', 'streams_count': streams,
                    'downloads_count': dls, 'likes_count': likes,
                    'chart_rank': rank, 'prev_chart_rank': prev_rank,
                }
            )
            created_songs.append(s)

        # Hymns
        hymns_data = [
            (1, 'Amazing Grace', 'Amazing grace! How sweet the sound', 'John Newton', 'Choicy Classic Hymnal',
             'Amazing grace! How sweet the sound\nThat saved a wretch like me!\nI once was lost, but now am found;\nWas blind, but now I see.\n\n\'Twas grace that taught my heart to fear,\nAnd grace my fears relieved;\nHow precious did that grace appear\nThe hour I first believed.'),
            (14, 'Great Is Thy Faithfulness', 'Great is Thy faithfulness, O God my Father', 'Thomas O. Chisholm', 'Choicy Classic Hymnal',
             'Great is Thy faithfulness, O God my Father,\nThere is no shadow of turning with Thee;\nThou changest not, Thy compassions, they fail not;\nAs Thou hast been, Thou forever wilt be.\n\nGreat is Thy faithfulness! Great is Thy faithfulness!\nMorning by morning new mercies I see.'),
            (28, 'How Great Thou Art', 'O Lord my God, when I in awesome wonder', 'Carl Boberg', 'Gospel Worship Collection',
             'O Lord my God, when I in awesome wonder\nConsider all the worlds Thy hands have made,\nI see the stars, I hear the rolling thunder,\nThy power throughout the universe displayed.\n\nThen sings my soul, my Savior God, to Thee:\nHow great Thou art, how great Thou art!'),
            (42, 'Blessed Assurance', 'Blessed assurance, Jesus is mine!', 'Fanny Crosby', 'Choicy Classic Hymnal',
             'Blessed assurance, Jesus is mine!\nOh, what a foretaste of glory divine!\nHeir of salvation, purchase of God,\nBorn of His Spirit, washed in His blood.\n\nThis is my story, this is my song,\nPraising my Savior all the day long.'),
            (67, 'It Is Well With My Soul', 'When peace, like a river, attendeth my way', 'Horatio Spafford', 'Gospel Worship Collection',
             'When peace, like a river, attendeth my way,\nWhen sorrows like sea billows roll;\nWhatever my lot, Thou hast taught me to say,\nIt is well, it is well with my soul.'),
        ]
        for num, title, first_line, comp, coll, lyr in hymns_data:
            hymn_rel = f"hymns/hymn_{num}.wav"
            generate_melodic_wav(os.path.join(settings.MEDIA_ROOT, hymn_rel), base_freq=196.0, duration=14, is_gospel=True)
            Hymn.objects.get_or_create(
                number=num,
                defaults={
                    'title': title, 'first_line': first_line, 'composer': comp,
                    'collection': coll, 'lyrics': lyr, 'audio_file': hymn_rel,
                }
            )

        # Videos
        videos_data = [
            ('Yahweh Sabaoth (Official Live Video)', 'Minister Kola Praise', 'Gospel', 'live', True,
             'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=600&q=80', 485000),
            ('Eko Blue Lights (Official Music Video)', 'Temson Vibe', 'Afrobeats', 'official', False,
             'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&q=80', 912000),
            ('Altar of Fire (Acoustic Session)', 'Adaeze Worship', 'Worship', 'acoustic', True,
             'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&q=80', 310000),
            ('Soweto Sunrise (Concert Film)', 'Kabelo Deep', 'Amapiano', 'concert', False,
             'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&q=80', 275000),
        ]
        for idx, (title, art_name, cat, vtype, is_gosp, thumb, views) in enumerate(videos_data):
            MusicVideo.objects.get_or_create(
                title=title,
                artist=artists[art_name],
                defaults={
                    'category': cat, 'video_type': vtype, 'is_gospel': is_gosp,
                    'thumbnail_url': thumb, 'video_url': 'https://www.w3schools.com/html/mov_bbb.mp4',
                    'duration_seconds': 240, 'release_date': date.today() - timedelta(days=idx * 5),
                    'views_count': views,
                }
            )

        # News
        news_data = [
            ('Choicy Music Launches Next-Gen Nigerian & African Streaming Ecosystem', 'Nigerian Music News',
             'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=700&q=80',
             'Choicy Music unveils its unified platform for Afrobeats, Gospel, Hymns, Lyrics, Artist Promotions, and Live Events.', True),
            ('Minister Kola Praise Tops Choicy Gospel Top 50 for Three Consecutive Weeks', 'Gospel Entertainment',
             'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=700&q=80',
             'The live worship anthem "Yahweh Sabaoth" continues to break streaming records across Lagos, Abuja, and the diaspora.', True),
            ('Inside Temson Vibe\'s "Lagos Midnight": How Blue-Sky Production Defined 2026', 'Artist Interviews',
             'https://images.unsplash.com/photo-1614613535768-56852bb394b1?w=700&q=80',
             'In an exclusive Choicy Music interview, Temson Vibe breaks down the studio sessions behind Eko Blue Lights.', False),
        ]
        for title, cat, img, summary, feat in news_data:
            NewsArticle.objects.get_or_create(
                title=title,
                defaults={
                    'category': cat, 'featured_image': img, 'summary': summary,
                    'content': f"{summary}\n\nChoicy Music connects musicians, gospel ministers, independent artists, record labels, and fans in one commercial-grade ecosystem. Artists can upload releases, purchase promotional campaigns, and track verified listening analytics in real time.",
                    'tags': ['Choicy Music', cat, 'Nigeria'], 'is_featured': feat,
                }
            )

        # Events
        events_data = [
            ('Choicy Gospel Experience Lagos 2027', 'Gospel Concerts', 'Eko Convention Centre', 'Victoria Island, Lagos', 10000,
             'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=700&q=80',
             [{'name': 'Regular', 'price': 10000}, {'name': 'VIP', 'price': 35000}, {'name': 'VVIP Table', 'price': 150000}]),
            ('Afrobeats & Amapiano Blue Fest', 'Music Festivals', 'Tafawa Balewa Square', 'Lagos Island, Lagos', 15000,
             'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&q=80',
             [{'name': 'Early Bird', 'price': 15000}, {'name': 'Golden Circle', 'price': 45000}]),
        ]
        for idx, (title, cat, venue, loc, price, img, tiers) in enumerate(events_data):
            Event.objects.get_or_create(
                title=title,
                defaults={
                    'organiser': org_user, 'category': cat, 'venue': venue, 'location': loc,
                    'event_date': timezone.now() + timedelta(days=30 + idx * 21),
                    'banner_url': img,
                    'description': f"Join thousands of music lovers live at {venue}, {loc} for {title}.",
                    'ticket_price_ngn': price, 'ticket_tiers': tiers, 'is_featured': True,
                }
            )

        # Official Playlists
        pl1, _ = Playlist.objects.get_or_create(
            name='Choicy Afrobeats Heat',
            defaults={'is_official': True, 'is_public': True, 'description': 'The hottest Nigerian & African hits right now.',
                      'cover_url': 'https://images.unsplash.com/photo-1614613535768-56852bb394b1?w=500&q=80'}
        )
        pl1.songs.set([s for s in created_songs if not s.is_gospel])

        pl2, _ = Playlist.objects.get_or_create(
            name='Gospel & Worship Sanctuary',
            defaults={'is_official': True, 'is_public': True, 'description': 'Anointed gospel, worship & praise curated by Choicy Music.',
                      'cover_url': 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=500&q=80'}
        )
        pl2.songs.set([s for s in created_songs if s.is_gospel])

        # Promotion Packages
        pkgs = [
            ('Basic Music Release', 'artist', 25000, 7, ['7-Day Song Listing', 'Social Share Card', 'Verified Analytics']),
            ('Standard Song Promotion', 'artist', 75000, 14, ['14-Day Homepage Trending Slot', 'Push Notification', 'Lyrics Highlight']),
            ('Premium Full Artist Publicity', 'artist', 250000, 30, ['Hero Banner Feature', 'Editorial Interview', 'Sponsored Chart Spotlight', 'Social Media Blast']),
            ('Homepage Banner Ad', 'advertiser', 180000, 14, ['High-Visibility Blue/White Banner', 'Click & Impression Tracking', 'Dedicated Support']),
        ]
        for name, ttype, price, days, deliv in pkgs:
            pkg, _ = PromotionPackage.objects.get_or_create(
                name=name,
                defaults={'target_type': ttype, 'price_ngn': price, 'duration_days': days,
                          'deliverables': deliv, 'description': f"{name} — {days} days of guaranteed Choicy Music exposure."}
            )
            if name == 'Standard Song Promotion' and created_songs:
                PromotionCampaign.objects.get_or_create(
                    title='Eko Blue Lights Launch Boost',
                    defaults={
                        'package': pkg, 'song': created_songs[1], 'placement': 'Homepage Trending',
                        'status': 'active', 'impressions': 84200, 'clicks': 9340,
                        'amount_paid_ngn': price, 'payment_reference': 'PSK-DEMO-88412'
                    }
                )

        self.stdout.write(self.style.SUCCESS('Choicy Music seeded successfully!'))
