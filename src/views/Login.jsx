import { useForm } from "react-hook-form";
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE;
const API_PATH = import.meta.env.VITE_API_PATH;

function Login(){

      const {
        register,
        handleSubmit,
        formState:{errors}
      }=useForm({
        mode:"onChange",
        defaultValues:{
          username:"jxd825@hotmail.com",
          password:""
        }
      });

      
    // 帳號密碼輸入
    // const handleInputChange=(e)=>{
    //     const {name,value}=e.target;
    //     console.log(name,value);
    //     setFormData((preData)=>({
    //     ...preData,
    //     [name]:value
    //     }))
    // };

    // 登入
    const onSubmit=async(formData)=>{
        try{
        // e.preventDefault();
        const res=await axios.post(`${API_BASE}/admin/signin`,formData)
        console.log(res.data)
        // 取得token
        // console.log(res.data.token)
        const {token,expired}=res.data;

        // 設定 cookie & token
        document.cookie = `hexToken=${token};expires=${new Date(expired)};`;
        axios.defaults.headers.common['Authorization'] = token;

        }catch(error){
        console.log(error.response?.data.message);
        }
    };



    return (
    <>
    <div className="container login">
        <form className="form-floating" onSubmit={handleSubmit(onSubmit)}>
          <h1 className="mb-5">請先登入</h1>
          <div className="form-floating mb-3">
            <input 
              type="email" 
              className="form-control" 
              id="username" 
              placeholder="name@example.com"
              name="username"
              {...register("email", {
                required: "請輸入 Email",
                pattern: {
                  value: /^\S+@\S+$/i,
                  message: "Email 格式不正確",
                },
              })}
            />
            <label htmlFor="username">使用者帳號</label>
            {
              errors.email && <p className="text-danger">{errors.email.message}</p>
            }
          </div>
          <div className="form-floating">
            <input 
              type="password" 
              className="form-control" 
              id="password" 
              placeholder="Password"
              name="password"
              {...register("password", {
                required: "請輸入密碼",
                minLength: {
                  value: 6,
                  message: "使用者密碼不正確",
                },
              })}
            />
            <label htmlFor="password">使用者密碼</label>
            {
              errors.password && <p className="text-danger">{errors.password.message}</p>
            }
          </div>
          <button className="btn btn-warning btn-lg w-100 mt-5" type="submit">登入</button>
        </form>
    </div>
    
    </>);
}

export default Login;