import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { AboutMe } from './pages/about-me/about-me';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';

export const routes: Routes = [
    {
        path: '',
        component: Home,
        title: 'YoRHa Game Room'
    },
    {
        path: 'about-me',
        component: AboutMe,
        title: 'YoRHa Game Room | Sobre mí'
    },
    {
        path: 'login',
        component: Login,
        title: 'YoRHa Game Room | Login'
    },
    {
        path: 'register',
        component: Register,
        title: 'YoRHa Game Room | Register'
    },
    {
        path: '**',
        redirectTo: '',
        pathMatch: "full"
    }
];
