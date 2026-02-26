import axios from "axios";
import { useEffect, useState, useRef } from "react";
import { currency } from "../../utils/filter";
import { useForm } from "react-hook-form";
import { Oval } from "react-loader-spinner";
import * as bootstrap from "bootstrap";
import SingleProductModal from "../../components/SingleProductModal";

const API_BASE = import.meta.env.VITE_API_BASE;
const API_PATH = import.meta.env.VITE_API_PATH;

function Checkout(){
    const [cart,setCart]=useState([]);
    const [product,setProduct]=useState({});
    const [products,setProducts]=useState([]);
    const [loadingCartId,setLoadingCartId]=useState(null);
    const [loadingProductId,setLoadingProductId]=useState(null);
    const productModalRef=useRef(null);

    const {
        register,
        handleSubmit,
        formState:{errors},
    }=useForm({mode:"onSubmit"});

    const onSubmit=async(formData)=>{
        console.log(formData);
        try{
            const data={
                user:formData,
                message:formData.message
            }
            const res=await axios.post(`${API_BASE}/api/${API_PATH}/order`,{data});
            console.log(res);
            const resUpdate=await axios.get(`${API_BASE}/api/${API_PATH}/cart`);
            setCart(resUpdate.data.data);
        }catch(error){
            console.log(error.message);
        }
    };

    const handleView=async(id)=>{
            setLoadingProductId(id);
            try{
                const res=await axios.get(`${API_BASE}/api/${API_PATH}/product/${id}`);
                setProduct(res.data.product);
            }catch(error){
                console.log(error.response);
            }finally{
                setLoadingProductId(null);
            };

            productModalRef.current.show();
        };
    
    const closeModal=()=>{
        productModalRef.current.hide();
    };


    // 取得購物車資料
    useEffect(()=>{
        const getProducts=async()=>{
            try{
                const res=await axios.get(`${API_BASE}/api/${API_PATH}/products`);
                console.log(res.data.products);
                setProducts(res.data.products);
            }catch(error){
                console.log(error.response);
            }
        }
        getProducts();
        const getCart=async()=>{
            try{
                const res=await axios.get(`${API_BASE}/api/${API_PATH}/cart`);
                // console.log(res.data.data);
                setCart(res.data.data);
            }catch(error){
                console.log(error.data.data);
            }
        };
        getCart();

        productModalRef.current=new bootstrap.Modal("#productModal",{
            keyboard:false
        });
        // Modal 關閉時移除焦點
        document
            .querySelector("#productModal")
            .addEventListener("hide.bs.modal", () => {
            if (document.activeElement instanceof HTMLElement) {
                document.activeElement.blur();
            }
            });
    },[])

    // 加入購物車
    const addCart=async (id,qty=1)=>{

        setLoadingCartId(id);

        try{
            const data={
                product_id: id,
                qty
                };
            
            const res=await axios.post(`${API_BASE}/api/${API_PATH}/cart`,{data});
            console.log(res.data);

             // 重新取得購物車資料
            const resUpdate=await axios.get(`${API_BASE}/api/${API_PATH}/cart`);
            setCart(resUpdate.data.data);

        }catch(error){
            console.log(error.response);    
        }finally{
            setLoadingCartId(null);
        }
    };

    // 更新購物車數量
    const updateCart=async(cartId,productId,qty=1)=>{
        if (qty <= 0) {
        alert("商品數量不可小於 1");
        return; 
        }
        try{
            const data={
                product_id: productId,
                qty
            };
            const res=await axios.put(`${API_BASE}/api/${API_PATH}/cart/${cartId}`,{data});
            console.log(res);
            // 重新取得購物車資料
            const resUpdate=await axios.get(`${API_BASE}/api/${API_PATH}/cart`);
            setCart(resUpdate.data.data);
        }catch(error){
            console.log(error.response);
        }
    };

    // 刪除單筆商品
    const delCart=async(cartId)=>{
        try{
            const res=await axios.delete(`${API_BASE}/api/${API_PATH}/cart/${cartId}`);
            console.log(res);
            // 重新取得購物車資料
            const resUpdate=await axios.get(`${API_BASE}/api/${API_PATH}/cart`);
            setCart(resUpdate.data.data);
        }catch(error){
            console.log(error.response);
        }
    };

    // 清空購物車
    const clearCart=async()=>{
        try{
            const res=await axios.delete(`${API_BASE}/api/${API_PATH}/carts`);
            console.log(res);
            // 重新取得購物車資料
            const resUpdate=await axios.get(`${API_BASE}/api/${API_PATH}/cart`);
            setCart(resUpdate.data.data);
        }catch(error){
            console.log(error.response);
        }
    };

    return (
    <>
        <div className="container">
            {/* 產品列表 */}
        <table className="table align-middle">
        <thead>
            <tr>
            <th>圖片</th>
            <th>商品名稱</th>
            <th>價格</th>
            <th></th>
            </tr>
        </thead>
        <tbody>
            {
                products.map(product=>(
                    <tr key={product.id}>
                        <td style={{ width: "200px" }}>
                            <div
                            style={{
                                height: "100px",
                                backgroundSize: "cover",
                                backgroundPosition: "center",
                                backgroundImage: `url(${product.imageUrl})`,
                            }}
                            ></div>
                        </td>
                        <td>{product.title}</td>
                        <td>
                            <del className="h6">原價：{product.origin_price}</del>
                            <div className="h5">特價：{product.price}</div>
                        </td>
                        <td>
                            <div className="btn-group btn-group-sm">
                            <button type="button" 
                                    className="btn btn-outline-secondary"
                                    onClick={()=>handleView(product.id)}
                                    disabled={loadingProductId === product.id}
                            >
                                {
                                    loadingProductId === product.id ? 
                                    <Oval
                                        color="blue"
                                        width={80}
                                        height={16}
                                    /> 
                                    : "查看更多"
                                }
                            </button>
                            <button type="button" 
                                    className="btn btn-outline-danger"
                                    onClick={()=>addCart(product.id)}
                                    disabled={loadingCartId === product.id}
                            >
                                {
                                    loadingCartId === product.id ? 
                                    <Oval
                                        color="blue"
                                        width={80}
                                        height={16}
                                    /> 
                                    : "加到購物車"
                                }
                            </button>
                            </div>
                        </td>
                    </tr>
                ))
            }
        </tbody>
        </table>
            {/* 購物車列表 */}
            <h2>購物車列表</h2>
            <div className="text-end mt-4">
                <button 
                    type="button" 
                    className="btn btn-outline-danger"
                    onClick={()=>clearCart()}
                >
                清空購物車
                </button>
            </div>
            <table className="table">
                <thead>
                <tr>
                    <th scope="col"></th>
                    <th scope="col">品名</th>
                    <th scope="col">數量/單位</th>
                    <th scope="col">小計</th>
                </tr>
                </thead>
                <tbody>
                    {
                        cart?.carts?.map(cartItem=>(
                            <tr key={cartItem.id}>
                                <td>
                                    <button 
                                        type="button" 
                                        className="btn btn-outline-danger btn-sm" 
                                        onClick={()=>delCart(cartItem.id)}
                                    >
                                        刪除
                                    </button>
                                </td>
                                <th scope="row">
                                    {cartItem.product.title}
                                </th>
                                <td>
                                    <div className="input-group input-group-sm mb-3">
                                    <input 
                                        type="number" 
                                        className="form-control" 
                                        aria-label="Sizing example input" 
                                        aria-describedby="inputGroup-sizing-sm"
                                        value={cartItem.qty}
                                        onChange={(e)=>updateCart(cartItem.id,cartItem.product_id,Number(e.target.value))}
                                    />
                                    <span className="input-group-text" id="inputGroup-sizing-sm">
                                        {cartItem.product.unit}
                                    </span>
                                    </div>
                                </td>
                                <td className="text-end">
                                    {currency(cartItem.final_total)}
                                </td>
                            </tr>
                        ))
                    }
                </tbody>
                <tfoot>
                <tr>
                    <td className="text-end" colSpan="3">
                    總計
                    </td>
                    <td className="text-end">
                        {currency(cart?.final_total)}
                    </td>
                </tr>
                </tfoot>
            </table>
            {/* 結帳頁面 */}
            <div className="my-5 row justify-content-center">
                <form className="col-md-6" onSubmit={handleSubmit(onSubmit)}>
                    <div className="mb-3">
                    <label htmlFor="email" className="form-label">
                        Email
                    </label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        className="form-control"
                        placeholder="請輸入 Email"
                        defaultValue="example@gamil.com"
                        {...register("email",{
                            required:"請輸入 Email",
                            pattern: {
                                value: /^\S+@\S+$/i,
                                message: "Email 格式不正確",
                            }
                        })}
                    />
                    {
                        errors.email && (<p className="text-danger">{errors.email.message}</p>)
                    }
                    </div>

                    <div className="mb-3">
                    <label htmlFor="name" className="form-label">
                        收件人姓名
                    </label>
                    <input
                        id="name"
                        name="name"
                        type="text"
                        className="form-control"
                        placeholder="請輸入姓名"
                        defaultValue="小松"
                        {...register("name",{
                            required:"請輸入姓名",
                            minLength: {
                                value: 2,
                                message: "姓名最少輸入兩個字",
                            }
                        })}
                    />
                    {
                        errors.name && (<p className="text-danger">{errors.name.message}</p>)
                    }
                    </div>

                    <div className="mb-3">
                    <label htmlFor="tel" className="form-label">
                        收件人電話
                    </label>
                    <input
                        id="tel"
                        name="tel"
                        type="tel"
                        className="form-control"
                        placeholder="請輸入電話"
                        defaultValue="0912345678"
                        {...register("tel",{
                            required:"請輸入電話",
                            minLength: { value: 8, message: "電話至少 8 碼" },
                            pattern: {
                                value: /^\d+$/,
                                message: "電話請輸入阿拉伯數字",
                            }
                        })}
                    />
                    {
                        errors.tel && (<p className="text-danger">{errors.tel.message}</p>)
                    }
                    </div>

                    <div className="mb-3">
                    <label htmlFor="address" className="form-label">
                        收件人地址
                    </label>
                    <input
                        id="address"
                        name="address"
                        type="text"
                        className="form-control"
                        placeholder="請輸入地址"
                        defaultValue="新北市新莊區新樹路53巷"
                        {...register("address",{
                            required:"請輸入地址",
                        })}
                    />
                    {
                        errors.address && (<p className="text-danger">{errors.address.message}</p>)
                    }
                    </div>

                    <div className="mb-3">
                    <label htmlFor="message" className="form-label">
                        留言
                    </label>
                    <textarea
                        id="message"
                        className="form-control"
                        cols="30"
                        rows="10"
                         {...register("message")}
                    ></textarea>
                    </div>
                    <div className="text-end">
                    <button type="submit" className="btn btn-danger">
                        送出訂單
                    </button>
                    </div>
                </form>
            </div>

            <SingleProductModal 
                product={product}
                addCart={addCart}
                closeModal={closeModal}
            />
        </div>
    </>)
};

export default Checkout;