import { useNavigate } from "react-router-dom";
import AddStock from "../../components/stock_management/AddStock";

export default function StockInForm() {
  const navigate = useNavigate();

  return (
    <AddStock onBack={() => navigate("/product-history")} />
  );
}
