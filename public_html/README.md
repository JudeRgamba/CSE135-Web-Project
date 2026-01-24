GITHUB DEPLOYMENT SETUP🔨

My Process: 

I first mirrored my file structure on from my remote repository on digital ocean onto my local device. 

Next, I created a github repository to store local changes made on my website so that they can be tested before deploying straight to the server. This allows for less error checking and safer deployments.

In my deploy.yml, I connect to the server IP address from Digital Ocean and sign in with my ssh key. Once authorized, I am able to push changes made to the remote repo. 

With everything setup, everytime I push to main from my local repo, it syncs up with my server and my changes are seen.