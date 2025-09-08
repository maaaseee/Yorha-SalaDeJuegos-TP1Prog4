import { Component, OnInit, signal } from '@angular/core';
import { GithubService, GitHubUser } from '../../services/github/github-service';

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
  imports: [],
  templateUrl: './about-me.html',
  styleUrl: './about-me.css'
})
export class AboutMe implements OnInit {
  githubUser = signal<GitHubUser | undefined>(undefined);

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


