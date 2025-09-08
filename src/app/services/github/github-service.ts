import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

export type GitHubUser = {
  username: string,
  name: string,
  id: number
  avatar_url: string,
  bio: string,
  repos_quantity: number
}

@Injectable({
  providedIn: 'root'
})
export class GithubService {
  private apiURL = "https://api.github.com/users/maaaseee";

  constructor(private http: HttpClient) {}

  getGitHubUser(): Observable<GitHubUser> {
    return this.http.get<any>(this.apiURL).pipe(
      map(response => {
        const githubUser: GitHubUser = {
          username: response.login,
          name: response.name,
          id: response.id,
          avatar_url: response.avatar_url,
          bio: response.bio,
          repos_quantity: response.public_repos
        }
        return githubUser;
      })
    );
  }
}
