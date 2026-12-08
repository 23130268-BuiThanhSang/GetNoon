import {useAppDispatch, useAppSelector} from "../redux/Hooks/hooks.tsx";
import '../assets/scss/meals.css';
import { useEffect, useMemo, useState } from "react";
import type { Category } from "../redux/slices/CategoriesSlice.tsx";
import { setCategories} from "../redux/slices/CategoriesSlice.tsx";
import useAPI from "../redux/Hooks/useAPI.tsx";
import MealCard from "../components/MealCard.tsx";
import {API_URL} from "../config/api.ts";

function Meals() {
    const dispatch = useAppDispatch();
    const meals = useAppSelector((state) => state.meals.items);
    const [searchQuery, setSearchQuery] = useState<string>("");
    const [selectedCategory, setSelectedCategory] = useState<string>("all");
    const [priceRange, setPriceRange] = useState<string>("all");
    const categoriesFromStore = useAppSelector((state) => state.categories?.items ?? []);
    const [sortBy, setSortBy] = useState<string>("featured");
    const { data: categoriesData, loading: categoriesLoading, error: categoriesError } = useAPI("http://localhost:3001/categories");
    const visible_count = 8;
    const step_count = 8;
    const [visibleCount, setVisibleCount] = useState<number>(visible_count);

    const normalizeVietnamese = (text: string): string => {
        return text
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/g, "d")
            .replace(/Đ/g, "d")
            .toLowerCase()
            .trim();
    };

    const normalizedQuery = normalizeVietnamese(searchQuery);

    useEffect(() => {
        if (categoriesData) {
            dispatch(setCategories(categoriesData as Category[]));
        }
    }, [categoriesData, dispatch]);

    const categories: Category[] = categoriesFromStore.length > 0 ? categoriesFromStore : ((categoriesData as Category[]) || []);
    const filteredMeals = useMemo(() => {
        const result = meals.filter((meal) => {
            const matchesCategory = selectedCategory === "all" || meal.category === selectedCategory;
            const matchesSearch = !normalizedQuery || normalizeVietnamese(meal.name).includes(normalizedQuery);
            let matchesPrice: boolean;

            switch (priceRange) {
                case "under_50k":
                    matchesPrice = meal.price < 50000;
                    break;
                case "50k_75k":
                    matchesPrice = meal.price >= 50000 && meal.price <= 75000;
                    break;
                case "75k_100k":
                    matchesPrice = meal.price > 75000 && meal.price <= 100000;
                    break;
                case "over_100k":
                    matchesPrice = meal.price > 100000;
                    break;
                default:
                    matchesPrice = true;
            }
            return matchesCategory && matchesSearch && matchesPrice;
        });

        return [...result].sort((a, b) => {
            switch (sortBy) {
                case "name_asc":
                    return a.name.localeCompare(b.name, "vi");
                case "name_desc":
                    return b.name.localeCompare(a.name, "vi");
                case "price_asc":
                    return a.price - b.price;
                case "price_desc":
                    return b.price - a.price;
                default:
                    return 0;
            }
        });
    }, [meals, selectedCategory, priceRange, normalizedQuery, sortBy]);

    const hasActiveFilters =
        searchQuery.trim() !== "" ||
        selectedCategory !== "all" ||
        priceRange !== "all" ||
        sortBy !== "featured";


    const handleResetFilters = () => {
        setSearchQuery("");
        setSelectedCategory("all");
        setPriceRange("all");
        setSortBy("featured");
        setVisibleCount(visible_count);
    };

    const visibleMeals = useMemo(
        () => filteredMeals.slice(0, visibleCount),
        [filteredMeals, visibleCount]
    );

    const remainingCount = Math.max(filteredMeals.length - visibleMeals.length, 0);

    return (
        <div className="meals_body">
            <h1>Danh sách món ăn</h1>
            <div className="meals_filter">
                <div className="title_filter">Tìm kiếm & Sắp xếp</div>
                <div className="search_group">
                    <div className="filter_content">
                        <p className="name_filter">Tìm kiếm</p>
                        <input className="meals_input" type="text" placeholder="Nhập tên món ăn" value={searchQuery} onChange={(e) => { setVisibleCount(visible_count); setSearchQuery(e.target.value)}} />
                    </div>
                    <div className="filter_content">
                        <p className="name_filter">Sắp xếp</p>
                        <select className="meals_select" value={sortBy} onChange={(e) => { setVisibleCount(visible_count); setSortBy(e.target.value)}}>
                            <option value="featured">Nổi bật</option>
                            <option value="name_asc">Tên A - Z</option>
                            <option value="name_desc">Tên Z - A</option>
                            <option value="price_asc">Giá tăng dần</option>
                            <option value="price_desc">Giá giảm dần</option>
                        </select>
                    </div>
                </div>
            </div>
            <div className="meals_container">
                <div className="filter_left">
                    <h2 className="title_filter">Bộ lọc món ăn</h2>
                    <div className="space_filter"></div>
                    <div className="filter_content">
                        <p className="name_filter">Danh mục</p>
                        <select className="meals_select_left" value={selectedCategory} onChange={(e) => { setSelectedCategory(e.target.value); setVisibleCount(visible_count);}}>
                            <option value="all">{categoriesLoading ? "Đang tải danh mục..." : "Tất cả danh mục"}</option>
                            {categories.map(cat => (
                                <option key={cat.id} value={cat.name}>{cat.name}</option>
                            ))}
                        </select>
                        {categoriesError && (
                            <p>Không tải được danh mục: {categoriesError.message}</p>
                        )}
                    </div>
                    <div className="space_filter"></div>
                    <div className="filter_content">
                        <p className="name_filter">Khoảng giá</p>
                        <select className="meals_select_left" value={priceRange} onChange={(e) => { setPriceRange(e.target.value); setVisibleCount(visible_count); }}>
                            <option value="all">Tất cả mức giá</option>
                            <option value="under_50k">Dưới 50,000đ</option>
                            <option value="50k_75k">50,000 - 75,000đ</option>
                            <option value="75k_100k">75,000 - 100,000đ</option>
                            <option value="over_100k">Trên 100,000đ</option>
                        </select>
                    </div>
                    {hasActiveFilters && (
                        <div className="filter_actions">
                            <button type="button" className="btn_clear_filter" onClick={handleResetFilters}>Xóa bộ lọc</button>
                        </div>
                    )}
                </div>
                {visibleMeals.length > 0 ? (
                    <div className="featuredProduct">
                        {visibleMeals.map((meal) => (
                            <MealCard key={meal.id} meal={meal} />
                        ))}
                    </div>
                ) : (
                    <p className="meals_empty_text">Không tìm thấy món ăn phù hợp</p>
                )}
            </div>
            {remainingCount > 0 && (
                <div className="meals_pagination">
                    <button type="button" onClick={() => setVisibleCount((prev) => prev + step_count)}>Xem thêm</button>
                </div>
            )}
        </div>
    );
}

export default Meals