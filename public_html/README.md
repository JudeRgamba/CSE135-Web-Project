GITHUB DEPLOYMENT SETUP🔨

My Process: 

I first mirrored my file structure on from my remote repository on digital ocean onto my local device. 

Next, I created a github repository to store local changes made on my website so that they can be tested before deploying straight to the server. This allows for less error checking and safer deployments.

In my deploy.yml, I connect to the server IP address from Digital Ocean and sign in with my ssh key. Once authorized, I am able to push changes made to the remote repo. 

With everything setup, everytime I push to main from my local repo, it syncs up with my server and my changes are seen.

PASSWORDS FOR AUTHENTICATION:

Mysql: root access only requires sudo privelages
password: password

|USER|PASSWORD|
|jgamba|CSE135_Rocks|
|grader|CSE135_Rolls|

Compression:
Before enabling compression, the "size" column in the network tab showed the raw uncompressed file size. After enabling compression, the response header now includes 'content-encoding: gzip', which proves that the server is shrinking files for performance.

Server Name Change:
No matter what I changed: Servertoken, ServerSignature, or other flags I saw online, all I could get was change it the server name from full(entire version) to minimal(just apache).