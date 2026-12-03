const Input = ({ type = "text", className = "", ...props }) => {
    return (
        <input
            type={type}
            className={`w-full px-4 py-2 mt-1 border rounded-lg focus:outline-none focus:ring focus:ring-blue-300 ${className}`}
            {...props}
        />
    );
};

export default Input;
