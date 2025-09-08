import { Component, OnInit, signal } from '@angular/core';
import { GithubService, GitHubUser } from '../../services/github/github-service';
import { CommonModule, NgOptimizedImage } from '@angular/common';

type Project = {
  id: number;
  name: string;
  description: string;
  imageUrl: string;
  url: string;
};

@Component({
  selector: 'app-about-me',
  standalone: true,
  imports: [NgOptimizedImage, CommonModule],
  templateUrl: './about-me.html',
  styleUrl: './about-me.css'
})

export class AboutMe implements OnInit {
  githubUser = signal<GitHubUser | undefined>(undefined);

  isImageLoaded = false;

  constructor(private githubService: GithubService) {}

  ngOnInit(): void {
      this.githubService.getGitHubUser().subscribe({
      next: (user) => {
        this.githubUser.set(user);
      },
      error: (err) => {
        console.error('Error al obtener datos de GitHub:', err);
      }
    });
  }

  onImageLoad(): void {
    this.isImageLoaded = true;
  }

  projects: Project[] = [
    {
      id: 1,
      name: 'Simulador de IA',
      description: 'Una interfaz para simular el comportamiento de una red neuronal.',
      imageUrl: '/assets/imgs/ia-project.png',
      url: 'https://github.com/tu-usuario/proyecto-ia'
    },
    {
      id: 2,
      name: 'Sistema de Mapeo Global',
      description: 'Herramienta para visualizar datos geoespaciales críticos.',
      imageUrl: '/assets/imgs/map-project.png',
      url: 'https://github.com/tu-usuario/proyecto-mapa'
    },
  ];
}


