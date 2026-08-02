"""
Role-Based Access Control dependency factory.

Usage:
    @router.delete("/logs/{id}", dependencies=[Depends(require_role(UserRole.ADMIN))])
"""
from fastapi import Depends, HTTPException, status

from app.middleware.auth_middleware import get_current_user
from app.models.user import User, UserRole


def require_role(*allowed_roles: UserRole):
    def dependency(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Requires one of roles: {[r.value for r in allowed_roles]}",
            )
        return current_user

    return dependency


# Convenience shortcuts
require_admin = require_role(UserRole.ADMIN)
require_engineer_or_admin = require_role(UserRole.ADMIN, UserRole.DEVOPS_ENGINEER)
require_any_authenticated = get_current_user
