from django.urls import path

from .views import (
    AffiliateGraphicBulkSaveView,
    AffiliateGraphicDeleteView,
    AffiliateGraphicMatchView,
    AffiliateMyGraphicDownloadView,
    AffiliateMyGraphicView,
)

urlpatterns = [
    path("affiliate-image/match/", AffiliateGraphicMatchView.as_view()),
    path("affiliate-image/", AffiliateGraphicBulkSaveView.as_view()),
    path("affiliate-image/<int:graphic_id>/", AffiliateGraphicDeleteView.as_view()),
    path("affiliate-my-graphic/", AffiliateMyGraphicView.as_view()),
    path("affiliate-my-graphic/download/", AffiliateMyGraphicDownloadView.as_view()),
]
