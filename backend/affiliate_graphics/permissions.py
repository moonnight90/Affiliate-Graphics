from rest_framework.permissions import BasePermission


class CanManageAffiliateGraphics(BasePermission):
    message = "Admin access required."

    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == "admin"


class CanViewAffiliateGraphics(BasePermission):
    message = "Affiliate access required."

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == "affiliate"
            and hasattr(request.user, "affiliate")
        )
