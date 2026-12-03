import { useState } from "react";
import "./styles/App.css";
import Vuorot from "./pages/Vuorot";
import Siivoojat from "./pages/Siivoojat";

function App() {
	const [activeView, setActiveView] = useState("Vuorot");

	return (
		<div id="main-container">
			<div id="topBar">
				<button
					className={`nav-button ${activeView == "Vuorot" ? "active" : ""}`}
					onClick={() => {
						setActiveView("Vuorot");
					}}>
					Vuorot
				</button>
				<button
					className={`nav-button ${activeView == "Siivoojat" ? "active" : ""}`}
					onClick={() => {
						setActiveView("Siivoojat");
					}}>
					Siivoojat
				</button>
			</div>

			<div id="view-container">
				{activeView == "Vuorot" ? <Vuorot /> : <></>}
				{activeView == "Siivoojat" ? <Siivoojat /> : <></>}
			</div>
		</div>
	);
}

export default App;
