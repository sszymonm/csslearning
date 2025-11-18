import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import Register from "./pages/Register.jsx";
import Profile from "./pages/Profile.jsx";
import Login from "./pages/Login.jsx";
import Lessons_panel from "./pages/Lessons_panel/Lessons_panel.jsx";

import No_access from "./pages/panel/No_access.jsx";
import No_access2 from "./pages/panel/No_access2.jsx";
import No_access3 from "./pages/panel/No_access3.jsx";

import Panel1 from "./pages/panel/Panel1/Panel1.jsx";
import Panel2 from "./pages/panel/Panel2/Panel2.jsx";
import Panel3 from "./pages/panel/Panel3/Panel3.jsx";

import Theory from "./pages/panel/Panel1/panel1_theory/Theory.jsx";
import Lesson1 from "./pages/panel/Panel1/panel1_theory/Lesson1.jsx";
import Lesson2 from "./pages/panel/Panel1/panel1_theory/Lesson2.jsx";

import Theory2 from "./pages/panel/Panel2/panel2_theory/Theory2.jsx"; 
import Lesson3 from "./pages/panel/Panel2/panel2_theory/Lesson3.jsx"; 
import Lesson4 from "./pages/panel/Panel2/panel2_theory/Lesson4.jsx"; 

import Theory3 from "./pages/panel/Panel3/panel3_theory/Theory3.jsx"; 
import Lesson5 from "./pages/panel/Panel3/panel3_theory/Lesson5.jsx"; 
import Lesson6 from "./pages/panel/Panel3/panel3_theory/Lesson6.jsx"; 

import Exercises from "./pages/panel/Panel1/panel1_exercise/Exercises.jsx";
import Exercise11 from "./pages/panel/Panel1/panel1_exercise/Exercise11.jsx";
import Exercise12 from "./pages/panel/Panel1/panel1_exercise/Exercise12.jsx";
import Exercise13 from "./pages/panel/Panel1/panel1_exercise/Exercise13.jsx";
import Exercise14 from "./pages/panel/Panel1/panel1_exercise/Exercise14.jsx";
import Exercise15 from "./pages/panel/Panel1/panel1_exercise/Exercise15.jsx";
import Exercise16 from "./pages/panel/Panel1/panel1_exercise/Exercise16.jsx";
import Exercise17 from "./pages/panel/Panel1/panel1_exercise/Exercise17.jsx";
import Exercise18 from "./pages/panel/Panel1/panel1_exercise/Exercise18.jsx";
import Exercise19 from "./pages/panel/Panel1/panel1_exercise/Exercise19.jsx";
import Exercise110 from "./pages/panel/Panel1/panel1_exercise/Exercise110.jsx";

import Exercises2 from "./pages/panel/Panel2/panel2_exercise/Exercises2.jsx"; 
import Exercise21 from "./pages/panel/Panel2/panel2_exercise/Exercise21.jsx";
import Exercise22 from "./pages/panel/Panel2/panel2_exercise/Exercise22.jsx";
import Exercise23 from "./pages/panel/Panel2/panel2_exercise/Exercise23.jsx";
import Exercise24 from "./pages/panel/Panel2/panel2_exercise/Exercise24.jsx";
import Exercise25 from "./pages/panel/Panel2/panel2_exercise/Exercise25.jsx";
import Exercise26 from "./pages/panel/Panel2/panel2_exercise/Exercise26.jsx";
import Exercise27 from "./pages/panel/Panel2/panel2_exercise/Exercise27.jsx";
import Exercise28 from "./pages/panel/Panel2/panel2_exercise/Exercise28.jsx";
import Exercise29 from "./pages/panel/Panel2/panel2_exercise/Exercise29.jsx";
import Exercise210 from "./pages/panel/Panel2/panel2_exercise/Exercise210.jsx";

import Exercises3 from "./pages/panel/Panel3/panel3_exercise/Exercises3.jsx";
import Exercise31 from "./pages/panel/Panel3/panel3_exercise/Exercise31.jsx";
import Exercise32 from "./pages/panel/Panel3/panel3_exercise/Exercise32.jsx";
import Exercise33 from "./pages/panel/Panel3/panel3_exercise/Exercise33.jsx";
import Exercise34 from "./pages/panel/Panel3/panel3_exercise/Exercise34.jsx";
import Exercise35 from "./pages/panel/Panel3/panel3_exercise/Exercise35.jsx";
import Exercise36 from "./pages/panel/Panel3/panel3_exercise/Exercise36.jsx";
import Exercise37 from "./pages/panel/Panel3/panel3_exercise/Exercise37.jsx";
import Exercise38 from "./pages/panel/Panel3/panel3_exercise/Exercise38.jsx";
import Exercise39 from "./pages/panel/Panel3/panel3_exercise/Exercise39.jsx";
import Exercise310 from "./pages/panel/Panel3/panel3_exercise/Exercise310.jsx";

import Minigame from "./pages/panel/additional_exercises/Minigame.jsx";
import ExerciseA1 from "./pages/panel/additional_exercises/ExerciseA1.jsx";
import ExerciseA2 from "./pages/panel/additional_exercises/ExerciseA2.jsx";
import ExerciseA3 from "./pages/panel/additional_exercises/ExerciseA3.jsx";
import ExerciseA4 from "./pages/panel/additional_exercises/ExerciseA4.jsx";
import ExerciseA5 from "./pages/panel/additional_exercises/ExerciseA5.jsx";
import ExerciseA6 from "./pages/panel/additional_exercises/ExerciseA6.jsx";
import ExerciseA7 from "./pages/panel/additional_exercises/ExerciseA7.jsx";

import Test1 from "./pages/panel/Panel1/panel1_test1/Test1.jsx";
import Test2 from "./pages/panel/Panel2/panel2_test/test2.jsx";
import Test3 from "./pages/panel/Panel3/panel3_test/test3.jsx";

import Ranking from "./pages/ranking.jsx";

import MainLayout from "./layout/MainLayout.jsx";

import LogoutSuccess from "./pages/LogoutSuccess.jsx";

import ChatRequestForm from "./pages/ChatRequestForm.jsx";

import ChangeLayout from "./pages/panel/additional_exercises/ChangeLayout.jsx";

import LeagueInformation from "./pages/LeagueInformation.jsx";

import UploadAvatar from "./pages/UploadAvatar.jsx";


const router = createBrowserRouter([
  {
    path: "/",
    element: <App></App>,
    errorElement: <MainLayout><h1>nie ma takiej strony</h1></MainLayout>
  },
  {
    path: "/register",
    element: <Register></Register>,
  },
  {
    path: "/login",
    element: <Login></Login>,
  },
  {
    path: "/lessons_panel",
    element: <Lessons_panel></Lessons_panel>,
  },
  {
    path: "/leagues",
    element: <LeagueInformation></LeagueInformation>
  },
  {
    path: "/profile",
    element: <Profile></Profile>,
  },
  {
    path: "/profile/spotkanie",
    element: <ChatRequestForm></ChatRequestForm>,
  },
  {
    path: "/profile/panel",
    element: <Minigame></Minigame>,
  },
  {
    path: "profile/panel/Ex1",
    element: <ExerciseA1></ExerciseA1>,
  },
  {
    path: "profile/panel/Ex2",
    element: <ExerciseA2></ExerciseA2>,
  },
  {
    path: "profile/panel/Ex3",
    element: <ExerciseA3></ExerciseA3>,
  },
  {
    path: "profile/panel/Ex4",
    element: <ExerciseA4></ExerciseA4>,
  },
  {
    path: "profile/panel/Ex5",
    element: <ExerciseA5></ExerciseA5>,

  },
  {
    path: "profile/panel/Ex6",
    element: <ExerciseA6></ExerciseA6>,
  },
  {
    path: "profile/panel/Ex7",
    element: <ExerciseA7></ExerciseA7>,
  },
  {
    path: "profile/zmiana",
    element: <ChangeLayout></ChangeLayout>,
  },
  {
    path: "profile/upload-avatar",
    element: <UploadAvatar></UploadAvatar>,
  },
  {
    path: "/siema/lol",
    element: <div>it works</div>,
  },
  {
    path: "/lessons_panel/panel1",
    element: <Panel1></Panel1>,
  },
  {
    path: "/lessons_panel/panel1/theory",
    element: <Theory></Theory>,
  },
  {
    path: "/lessons_panel/panel1/theory",
    element: <Theory></Theory>,
  },
  {
    path: "/lessons_panel/panel1/theory/Lesson1",
    element: <Lesson1></Lesson1>,
  },
  {
    path: "/lessons_panel/panel1/theory/Lesson2",
    element: <Lesson2></Lesson2>,
  },
  {
    path: "/lessons_panel/panel1/exercise_panel",
    element: <Exercises></Exercises>,
  },
  {
    path: "/lessons_panel/panel1/exercise_panel/ex1",
    element:<Exercise11></Exercise11>,
  },
  {
    path: "/lessons_panel/panel1/exercise_panel/ex2",
    element:<Exercise12></Exercise12>,
  },
  {
    path: "/lessons_panel/panel1/exercise_panel/ex3",
    element:<Exercise13></Exercise13>,
  },
  {
    path: "/lessons_panel/panel1/exercise_panel/ex4",
    element:<Exercise14></Exercise14>,
  },
  {
    path: "/lessons_panel/panel1/exercise_panel/ex5",
    element:<Exercise15></Exercise15>,
  },
  {
    path: "/lessons_panel/panel1/exercise_panel/ex6",
    element:<Exercise16></Exercise16>,
  },
  {
    path: "/lessons_panel/panel1/exercise_panel/ex7",
    element:<Exercise17></Exercise17>,
  },
  {
    path: "/lessons_panel/panel1/exercise_panel/ex8",
    element:<Exercise18></Exercise18>,
  },
  {
    path: "/lessons_panel/panel1/exercise_panel/ex9",
    element:<Exercise19></Exercise19>,
  },
  {
    path: "/lessons_panel/panel1/exercise_panel/ex10",
    element: <Exercise110></Exercise110>,
  },
  {
    path: "/lessons_panel/panel1/test",
    element: <Test1></Test1>
  },
  {
    path:"/lessons_panel/panel2",
    element: <Panel2></Panel2>,
  },
  {
    path:"/lessons_panel/panel3",
    element: <Panel3></Panel3>,
  },
  {
    path:"/lessons_panel/panel4",
    element: <div>it works</div>,
  },
  {
    path:"/panel1/brak-zasobu",
    element:<No_access></No_access>
  },
  {
    path: "/logout-success",
    element: <LogoutSuccess></LogoutSuccess>,
  },
  {
    path: "/lessons_panel/panel2/theory",
    element: <Theory2></Theory2>, 
  },
  {
      path: "/lessons_panel/panel2/theory/Lesson3",
      element: <Lesson3></Lesson3>, 
  },
  {
      path: "/lessons_panel/panel2/theory/Lesson4",
      element: <Lesson4></Lesson4>,
  },
  {
      path: "/lessons_panel/panel2/exercise_panel/ex1",
      element: <Exercise21></Exercise21>, 
  },
  {
      path: "/lessons_panel/panel2/exercise_panel/ex2",
      element: <Exercise22></Exercise22>,
  },
  {
      path: "/lessons_panel/panel2/exercise_panel/ex3",
      element: <Exercise23></Exercise23>,
  },
  {
      path: "/lessons_panel/panel2/exercise_panel/ex4",
      element: <Exercise24></Exercise24>,
  },
  {
      path: "/lessons_panel/panel2/exercise_panel/ex5",
      element: <Exercise25></Exercise25>,
  },
  {
      path: "/lessons_panel/panel2/exercise_panel/ex6",
      element: <Exercise26></Exercise26>,
  },
  {
      path: "/lessons_panel/panel2/exercise_panel/ex7",
      element: <Exercise27></Exercise27>,
  },
  {
      path: "/lessons_panel/panel2/exercise_panel/ex8",
      element: <Exercise28></Exercise28>,
  },
  {
      path: "/lessons_panel/panel2/exercise_panel/ex9",
      element: <Exercise29></Exercise29>,
  },
  {
      path: "/lessons_panel/panel2/exercise_panel/ex10",
      element: <Exercise210></Exercise210>,
  },
  {
      path: "/lessons_panel/panel3/theory",
      element: <Theory3></Theory3>, 
  },
  {
      path: "/lessons_panel/panel3/theory/Lesson5",
      element: <Lesson5></Lesson5>, 
  },
  {
      path: "/lessons_panel/panel3/theory/Lesson6",
      element: <Lesson6></Lesson6>, 
  },
  {
      path: "/lessons_panel/panel3/exercise_panel/ex1",
      element: <Exercise31></Exercise31>, 
  },
  {
      path: "/lessons_panel/panel3/exercise_panel/ex2",
      element: <Exercise32></Exercise32>,
  },
  {
      path: "/lessons_panel/panel3/exercise_panel/ex3",
      element: <Exercise33></Exercise33>,
  },
  {
      path: "/lessons_panel/panel3/exercise_panel/ex4",
      element: <Exercise34></Exercise34>,
  },
  {
      path: "/lessons_panel/panel3/exercise_panel/ex5",
      element: <Exercise35></Exercise35>, 
  },
  {
      path: "/lessons_panel/panel3/exercise_panel/ex6",
      element: <Exercise36></Exercise36>,
  },
  {
      path: "/lessons_panel/panel3/exercise_panel/ex7",
      element: <Exercise37></Exercise37>,
  },
  {
      path: "/lessons_panel/panel3/exercise_panel/ex8",
      element: <Exercise38></Exercise38>,
  },
  {
      path: "/lessons_panel/panel3/exercise_panel/ex9",
      element: <Exercise39></Exercise39>,
  },
  {
      path: "/lessons_panel/panel3/exercise_panel/ex10",
      element: <Exercise310></Exercise310>,
  },
  {
    path: "/lessons_panel/panel2/exercise_panel",
    element: <Exercises2></Exercises2>,
  },
  {
    path: "/lessons_panel/panel3/exercise_panel",
    element: <Exercises3></Exercises3>, 
  },
  {
    path: "/lessons_panel/panel3",
    element: <Panel3></Panel3>,
  },
  {
    path: "/lessons_panel/panel2/test",
    element: <Test2></Test2>,
  },
  {
    path: "/lessons_panel/panel3/test",
    element: <Test3></Test3>,
  },
  {
    path: "/panel2/brak-zasobu",
    element: <No_access2></No_access2>, 
  },
  {
    path: "/panel3/brak-zasobu",
    element: <No_access3></No_access3>,
  },
  {
    path: "/ranking",
    element: <Ranking></Ranking>
  }
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
      <RouterProvider router={router} />
  </StrictMode>
);
