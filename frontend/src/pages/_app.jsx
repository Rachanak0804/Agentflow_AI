import React from 'react';
import Head from 'next/head';
import '../styles/globals.css';

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <title>Agentflow_AI | Multi-Agent Operations Automation Platform</title>
        <meta
          name="description"
          content="Agentic AI automation platform turning natural language prompts into visual workflows executed through a cooperating chain of 5 AI agents."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <Component {...pageProps} />
    </>
  );
}
