from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import HttpResponse
from django.urls import include, path
from core.models import Artist, Hymn, NewsArticle, Song


def robots_txt(request):
    return HttpResponse("User-agent: *\nAllow: /\nSitemap: /sitemap.xml\n", content_type="text/plain")


def sitemap_xml(request):
    base = request.build_absolute_uri('/').rstrip('/')
    urls = [f"{base}/"]
    for s in Song.objects.filter(status='approved')[:100]:
        urls.append(f"{base}/song/{s.slug}")
    for a in Artist.objects.all()[:100]:
        urls.append(f"{base}/artist/{a.slug}")
    for h in Hymn.objects.all()[:100]:
        urls.append(f"{base}/hymn/{h.slug}")
    for n in NewsArticle.objects.filter(status='published')[:100]:
        urls.append(f"{base}/news/{n.slug}")
    xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u in urls:
        xml.append(f"<url><loc>{u}</loc></url>")
    xml.append('</urlset>')
    return HttpResponse('\n'.join(xml), content_type="application/xml")


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('core.urls')),
    path('robots.txt', robots_txt),
    path('sitemap.xml', sitemap_xml),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
