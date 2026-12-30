# Symbolic Dynamics Proof Index

A searchable, static directory of problems, proof links and working groups. The site works under any GitHub account and repository path. No database, API keys or ChatGPT account are needed. The directory starts empty. The file in `examples/` is a template only.

## First publication

1. Sign in to [GitHub](https://github.com/new) with the account that should own the site. Select that user or organization in **Owner**. Create an empty repository, for example `symbolic-dynamics`. A public repository works with GitHub Free. Skip automatic README, license and .gitignore creation.
2. Extract this ZIP. Open a terminal in the folder containing this README. Replace OWNER and REPOSITORY below with the destination from GitHub. Use the appropriate Git credentials for that account. The repository starts a fresh history.

```sh
git init -b main
git add .
git status --short
git commit -m "Set up the symbolic dynamics proof index"
git remote add origin https://github.com/OWNER/REPOSITORY.git
git push -u origin main
```

Check the staged files before committing. Include `.github/workflows/pages.yml`, `.pages.yml`, `.gitignore` and `problems/.gitkeep`. Do not upload the ZIP itself. If using GitHub Desktop, sign in to the chosen account, clone the empty repository, copy the extracted contents including hidden files into the clone, commit to main and push. On macOS, Command-Shift-period toggles hidden files in Finder.

3. Open **Settings → Pages** in the repository. Under **Build and deployment**, choose **GitHub Actions** as the source. The workflow is already included.
4. Open **Actions → Publish proof index → Run workflow** on main. The initial push can fail if Pages was not yet enabled. After deployment, open the URL in the deploy job or under Settings → Pages. A project URL normally looks like `https://OWNER.github.io/REPOSITORY/`. Subsequent pushes to main trigger deployment automatically.

## Edit through Pages CMS

1. Sign in at [Pages CMS](https://app.pagescms.org/) with a GitHub account with write access. Install or authorize its GitHub app for this repository. Select the repository and main branch. The root `.pages.yml` defines the form.
2. Open **Problems** and create an entry. Enter the title, topic and statement. Use a distinct title for each new file. Add one or more proof links with labels, types and full HTTPS URLs. If there are no links, provide a written AI proof in the notes field.
3. Add group members one per line. The coordinator appears automatically. Supply both coordinator name and email, or leave both blank. Only publish contacts who agree to be listed. Public Git history may retain deleted information.
4. Save. Check **Actions** for deployment status. To change or delete an entry, reopen it in Problems and save the edit or use the delete action. Protected branches may require merging a pull request before publication.

The editor is separate from the public site. The site renders LaTeX with KaTeX after the build. Use `$X$` for inline math and `$$h(X)=\\log 2$$` for display math. Statements and notes display as plain text with line breaks and math. Rich Markdown formatting in those fields is not interpreted.

## Edit directly on GitHub

Copy [the template](examples/template.md) into `problems/` under a unique filename like `golden-mean.md`. Replace all placeholders. Preserve the YAML delimiters. Use a literal block (`|`) for multiline notes containing LaTeX. The statement follows the second delimiter. Keep filenames stable since problem URLs use them. Delete the entire file to remove an entry. GitHub's file editor also works if you decide to stop using Pages CMS.

## Local preview and maintenance

Use Node.js 24 and npm. Run `npm ci`, `npm test`, then `npm run dev`. Open the local URL printed in the terminal. For a production preview run `npm run build` and `npm run preview`. Only `dist/` is deployed. The workflow rebuilds it from the source each time.

If deployment fails, open the failed step in Actions. Validation reports the problem filename and invalid field. Fix it and commit again. The previous successful deployment remains online. For a blank index check that files are directly inside `problems/` with a lowercase `.md` extension. If the CMS collection is missing, check that `.pages.yml` is in the repository root and that the correct branch is selected.

[GitHub Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) · [Pages CMS documentation](https://pagescms.org/docs/)
