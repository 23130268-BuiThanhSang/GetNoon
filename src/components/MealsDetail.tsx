import {useAppSelector} from "../redux/Hooks/hooks.tsx";
import { useState, type SubmitEvent } from "react";
import {useEffect, useRef} from "react";
// import {Link, useParams} from "react-router-dom";
import "../assets/scss/MealDetail.css";
import {useParams} from "react-router-dom";
import { useAppDispatch } from "../redux/Hooks/hooks.tsx";
import { addToCart } from "../redux/slices/cartSlice";
import "../assets/scss/Review.css";
import {API_URL} from "../config/api.ts";
import useAPI from "../redux/Hooks/useAPI.tsx";
import type {Order} from "../redux/slices/orderSlice.tsx";
type Size = {id:number, label:string, extra:number,note:string};
type Topping ={id:number, name:string, price:number};
type Review ={id:number, mealId:number, userId:number,userName:string,rating:number,comment:string, createdAt:string};

const renderStar = (rating:number)=>{
    return [1,2,3,4,5].map(
        (star:number) =>{
            let icondefault = "fa-regular fa-star";
            if(rating>=star-0.25){
                icondefault = "fa-solid fa-star";
            }else if(rating>=star-0.75){
                icondefault = "fa-solid fa-star-half-stroke";
            }
            return <i key={star} className={icondefault}></i>;
        }
    )
}

const API_URL_MEAL_DETAIL = `${API_URL}`;
function MealDetail() {
    const {id} = useParams();

    const meal = useAppSelector((state) =>
        state.meals.items.find((meal) => meal.id === Number(id))
    );
    const mealId = meal?.id;
    const [sizes, setSizes] = useState<Size[]>([]);
    const [size, setSize] = useState<Size|null>(null);

    const [toppings, setToppings] = useState<Topping[]>([]);
    const[selectedTopping, setSelectedTopping] = useState<Topping[]>([]);
    const [reviews, setReviews] = useState<Review[]>([]);
    const [quantity, setQuantity] = useState(1);
    const [userName, setUserName] = useState("");
    const [rating, setRating] = useState(5);
    const [hoverRating, setHoverRating] = useState(0);
    const [comment, setComment] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [reviewError, setReviewError] = useState("");
    const [filterStar, setFilterStar] = useState<number|null>(null);

    const currentUser = JSON.parse(
        localStorage.getItem("currentUser") || "null"
    );

    const { data } = useAPI(
        currentUser
            ? `${API_URL}/orders?userId=${encodeURIComponent(currentUser.id)}`
            : ""
    );
    const orders = (data ?? []) as Order[];
    const purchased = orders.some((order) =>
        order.items?.some(
            (item) =>  Number(mealId) === Number(item.mealId)
        ));








    const dispatch = useAppDispatch();
    const [showAddedToast, setShowAddedToast] = useState(false);
    const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const handleAddToCart = () => {
        dispatch(addToCart({
            cartItemId: crypto.randomUUID(),
            meal: meal,
            size: activeSize,
            topping: activeTopping,
            quantity: quantity,
            selected: true
        }));
        setShowAddedToast(true);

        if (toastTimer.current) {
            clearTimeout(toastTimer.current);
        }

        toastTimer.current = setTimeout(() => {
            setShowAddedToast(false);
        }, 2500);
    };
    useEffect(() => {
        return () => {
            if (toastTimer.current) {
                clearTimeout(toastTimer.current);
            }
        };
    }, []);

    useEffect(() => {
        if(!meal?.sizeIds?.length) {
            // setSizes([]);
            // setSize(null);
            return;
        }
        let ignore = false;
        const query = meal.sizeIds.map((id)=>`id=${id}`).join('&');
        fetch(`${API_URL_MEAL_DETAIL}/sizes?${query}`)
            .then(
            (res)=>res.json()
        ).then((data:Size[])=>{
            if(ignore){
                return;
            }
            setSizes(data);
            setSize(data[0]??null);
        })
        return () => {ignore=true};
    }, [meal]);

    useEffect(() => {
        if(!meal?.toppingIds?.length) {
            // setToppings([]);
            // setSelectedTopping([]);
            return;
        }
        let ignore = false;
        const query = meal.toppingIds.map((id)=>`id=${id}`).join('&');
        fetch(`${API_URL_MEAL_DETAIL}/toppings?${query}`)
            .then(
                (res)=>res.json()
            ).then((data:Topping[])=>{
            if(ignore){
                return;
            }
            setToppings(data);
            setSelectedTopping([]);
        })
        return () => {ignore=true};
    }, [meal]);

    const toggleToppings = (t:Topping) => {
            setSelectedTopping((prev)=>
                prev.some((x)=>x.id===t.id)?prev.filter((x)=>x.id!==t.id):[...prev,t]
            );
    }


    useEffect(() => {
        if(mealId===undefined) {
            return;
        }
        let ignore = false;
        fetch(`${API_URL_MEAL_DETAIL}/reviews?mealId=${mealId}`).then((res)=>res.json()).then((data:Review[])=>{
            if(ignore){
                return;
            }
            const sorted = [...data].sort((a:Review, b:Review) =>b.createdAt.localeCompare(a.createdAt));
            setReviews(sorted);

        })
        return () => {ignore=true};

    }, [mealId]);


    const handleSubmit = async (e:SubmitEvent) => {
        e.preventDefault();
        if(mealId===undefined) return;
        if(!userName.trim()){
            setReviewError("Vui lòng nhập tên của bạn !");
            return;
        }
        if (!comment.trim()){
            setReviewError("Vui lòng nhập nội dung đánh giá!");
            return;
        }
        try {
            setSubmitting(true);
            setReviewError("");
            const response = await fetch(`${API_URL_MEAL_DETAIL}/reviews`, {
                method: "POST",
                headers:{
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                     mealId,
                    userId:0,
                    userName,
                    rating,
                    comment: comment.trim(),
                    createdAt: new Date().toISOString(),
                }),

            });
            if (!response.ok) {
                throw new Error("gửi đánh giá thất bại")
            }
        }catch{
            setReviewError("Không thể gửi đánh giá vui lòng thử lại !")
        }finally {
            setSubmitting(false);
        }
    }

    const avgRating = reviews.length ? reviews.reduce((sum,r)=>sum+r.rating,0)/reviews.length:0;


    const filteredReviews =filterStar === null ? reviews : reviews.filter((r) =>Math.round(r.rating)===filterStar);

    if (!meal) {
        return <h1>Meal not found</h1>;
    }
    const hasSizes = meal?.sizeIds?.length > 0;
    const activeSizes = hasSizes ? sizes : [];
    const activeSize = hasSizes ? size : null;
    const hasToppings = meal?.toppingIds?.length > 0;
    const activeToppings = hasToppings ? toppings : [];
    const activeTopping = hasToppings ? selectedTopping:[];



    const unitPrice = meal.price+(activeSize?.extra ??0)+activeTopping.reduce((sum,t)=> sum+t.price,0);



    return (
        <div className="meal-detail">
            {/*<Link className="back-btn" to="/meals">*/}
            {/*    <i className="fa-solid fa-arrow-left"></i>*/}
            {/*    Quay lại thực đơn*/}
            {/*</Link>*/}
            {showAddedToast && (
                <div className="cart-toast" role="status">
                    <i className="fa-solid fa-circle-check"></i>
                    <div>
                        <strong>Thêm thành công!</strong>
                        <p>Vào giỏ hàng để tiến hành thanh toán.</p>
                    </div>
                </div>
            )}
            <div className="meal-detail-body">
                <div className="meal-image-wrapper">
                    <img className="meal-detail-image" src={meal.image} alt={meal.name} />
                </div>


                <div className="meal-detail-info">
                    <span className="meal-detail-category">{meal.category}</span>
                    <h1 className="meal-title">{meal.name}</h1>
                    <div className="meal-rating">
                        <span className="stars">{renderStar(avgRating)}</span>
                        <span className="score"> {avgRating.toFixed(1)}</span>
                        <span className="count">({reviews.length} đánh giá ) </span>
                    </div>
                    <p className="meal-description">{meal.description}</p>

                    {activeSizes.length > 0 && (
                        <div className="meal-options sizes">
                            <h3>Chọn size</h3>
                            <div className="options-grid">
                                {activeSizes.map((s) => (
                                    <button
                                        key={s.id}
                                        className={`option-btn ${activeSize?.id === s.id ? "active" : ""}`}
                                        onClick={() => setSize(s)}
                                    >
                                        <span className="label">
                                            {s.label} ({s.note})
                                        </span>
                                        {s.extra > 0 && <span className="extra"> {` +${s.extra.toLocaleString()}đ`}</span>}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    {activeToppings.length > 0 && (
                        <div className="meal-options toppings">
                            <h3>Chọn topping</h3>
                            <div className="options-list">
                                {activeToppings.map((t) => (
                                    <label key={t.id} className="topping-item">
                                        <div className="checkbox-wrapper">
                                            <input
                                                type="checkbox"
                                                checked={activeTopping.some((x) => x.id === t.id)}
                                                onChange={() => toggleToppings(t)}
                                            />
                                            <span>{t.name}</span>
                                        </div>
                                        <span className="price">(+{t.price.toLocaleString()}đ)</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    )}
                    <div className="meal-actions-bar">
                        <p className="meal-detail-price">{(unitPrice*quantity).toLocaleString()} VND</p>
                        <div className="action-controls">
                            <div className="quantity-selector">
                                <button onClick={() => setQuantity(q => Math.max(1, q - 1))}>-</button>
                                <span>{quantity}</span>
                                <button onClick={() => setQuantity(q => q + 1)}>+</button>
                            </div>
                            <button
                                className="btn-add-cart"
                                onClick={handleAddToCart}
                            >
                                Thêm vào giỏ hàng
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <div className="meal-detail-reviews">
                <h2>Đánh Giá Của khách hàng</h2>
                { purchased ? (
                    <form className="review-form" onSubmit={handleSubmit}>
                        <h3> Viết đánh giá của bạn</h3>
                        <div className="review-form-star">
                            <span>Đánh giá:</span>
                            {[1,2,3,4,5].map((star) =>(
                                <button key={star} type="button" className="review-star-button" onClick={()=>setRating(star)} onMouseEnter={()=>setHoverRating(star)} onMouseLeave={()=>setHoverRating(0)}>
                                    <i className={star<=(hoverRating||rating) ? "fa-solid fa-star" : "fa-regular fa-star"}></i>
                                </button>
                            ))}
                            <span className="review-star-text">{rating}/5</span>
                        </div>
                        <input type="text" className="review-input" placeholder="Nhập tên của bạn ..." value={userName} onChange={(e) => setUserName(e.target.value)} disabled={submitting} />
                        <textarea className="review-textarea" rows={3} placeholder="chia sẻ cảm nhận của bạn về món ăn ..." value ={comment} onChange={(e) => setComment(e.target.value)} disabled={submitting} />
                        {reviewError && <p className="review-error">{reviewError}</p>}
                        <button type="submit" className="review-submit-button" disabled={submitting}>
                            {submitting ? "Đang gửi ...": "Gửi đánh giá"}
                        </button>
                    </form>
                ) : (
                    <div className="review-form review-locked">
                        <h3>Viết đánh giá của bạn</h3>
                        <p className="review-notice">
                            <i className="fa-solid fa-circle-info"></i>{" "}
                            Bạn cần đặt mua món ăn này trước để có thể gửi đánh giá.
                        </p>
                    </div>
                )
                }

                {reviews.length > 0 && (
                    <div className="review-filters">
                        <button type="button" className={`review-filter-button ${filterStar===null ? "active": ""}`} onClick={()=>setFilterStar(null)}>tất cả ({reviews.length})</button>
                        {
                            [5,4,3,2,1].map((star) =>{
                                const count = reviews.filter((r) => Math.round(r.rating) === star).length;
                                return (
                                    <button key={star} type="button" className={`review-filter-button ${filterStar===star ? "active": ""}`} onClick={()=>setFilterStar(star)}> {star} sao ({count})</button>
                                );
                            })
                        }
                    </div>
                )}
                {filteredReviews.length===0 && (
                    <p>{ reviews.length===0?"Chưa có đánh giá nào" :`chưa có đánh giá ${filterStar}`}</p>) }
                {filteredReviews.map((review) => (
                    <div key={review.id} className="meal-detail-review">
                        <div className="meal-detail-review-head">
                            <strong>{review.userName}</strong>
                            <span>{new Date(review.createdAt).toLocaleString("vi-VN")}</span>
                        </div>
                        <div className="meal-detail-review-stars">
                            <span>{review.rating.toFixed(1)}</span>
                            {
                                renderStar(review.rating)
                            }
                        </div>
                        <p> {review.comment} </p>
                    </div>
                ))}
            </div>
        </div>

    );
}

export default MealDetail