import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers"; 

import Input from "@/Pages/Auth/Components/Input";
import Label from "@/Pages/Auth/Components/Label";
import Button from "@/Pages/Auth/Components/Button";
import Link from "@/Pages/Auth/Components/Link";
import Card from "@/Pages/Auth/Components/Card";
import Heading from "@/Pages/Auth/Components/Heading";
import Form from "@/Pages/Auth/Components/Form";

import { dummyUser } from "@/Data/Dummy";

const Login = () => {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        email: "",
        password: "",
    });

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const { email, password } = form;

        if (email === dummyUser.email && password === dummyUser.password) {
            localStorage.setItem("user", JSON.stringify(dummyUser));
            toastSuccess("Login berhasil"); 
            navigate("/admin/dashboard");
        } else {
            toastError("Email atau password salah!"); 
        }
    };

    return (
        <Card className="max-w-md">
            <Heading as="h2">Login</Heading>
            <Form onSubmit={handleSubmit}>
                <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="Masukkan email"
                        required
                    />
                </div>
                <div>
                    <Label htmlFor="password">Password</Label>
                    <Input
                        type="password"
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        placeholder="Masukkan password"
                        required
                    />
                </div>
                <div className="flex justify-between items-center">
                    <label className="flex items-center">
                        <input type="checkbox" className="mr-2" />
                        <span className="text-sm text-gray-600">Ingat saya</span>
                    </label>
                    <Link href="#" className="text-sm">
                        Lupa password?
                    </Link>
                </div>
                <Button type="submit" className="w-full">
                    Login
                </Button>
            </Form>
            <p className="text-sm text-center text-gray-600 mt-4">
                Belum punya akun? <Link href="#">Daftar</Link>
            </p>
        </Card>
    );
};

export default Login