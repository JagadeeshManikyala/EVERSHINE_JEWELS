"""Admin dashboard metrics and recent products summary service."""

from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from api.app.models.category import Category
from api.app.models.product import Product
from api.app.schemas.dashboard import DashboardStatsResponse, RecentProductSummary


def get_dashboard_stats(db: Session) -> DashboardStatsResponse:
    """Compute product and category statistics for the admin dashboard."""
    total_products = int(db.scalar(select(func.count(Product.id))) or 0)
    published_products = int(
        db.scalar(select(func.count(Product.id)).where(Product.is_published.is_(True))) or 0
    )
    unpublished_products = total_products - published_products
    available_products = int(
        db.scalar(select(func.count(Product.id)).where(Product.availability == "available")) or 0
    )
    unavailable_products = total_products - available_products
    featured_products = int(
        db.scalar(select(func.count(Product.id)).where(Product.is_featured.is_(True))) or 0
    )
    new_arrival_products = int(
        db.scalar(select(func.count(Product.id)).where(Product.is_new_arrival.is_(True))) or 0
    )

    total_categories = int(db.scalar(select(func.count(Category.id))) or 0)
    active_categories = int(
        db.scalar(select(func.count(Category.id)).where(Category.is_active.is_(True))) or 0
    )

    recent_rows = (
        db.scalars(
            select(Product)
            .options(joinedload(Product.category), joinedload(Product.images))
            .order_by(Product.created_at.desc(), Product.id.desc())
            .limit(6)
        )
        .unique()
        .all()
    )

    recent_products = []
    for prod in recent_rows:
        ordered_imgs = sorted(
            prod.images, key=lambda i: (not i.is_primary, i.display_order, i.id)
        )
        primary_url = ordered_imgs[0].image_url if ordered_imgs else None
        recent_products.append(
            RecentProductSummary(
                id=prod.id,
                product_code=prod.product_code,
                name=prod.name,
                category_name=prod.category.name if prod.category else "",
                gold_purity=prod.gold_purity,
                availability=prod.availability,
                is_published=prod.is_published,
                is_featured=prod.is_featured,
                primary_image_url=primary_url,
                created_at=prod.created_at,
            )
        )

    return DashboardStatsResponse(
        total_products=total_products,
        published_products=published_products,
        unpublished_products=unpublished_products,
        available_products=available_products,
        unavailable_products=unavailable_products,
        total_categories=total_categories,
        active_categories=active_categories,
        featured_products=featured_products,
        new_arrival_products=new_arrival_products,
        recent_products=recent_products,
    )
