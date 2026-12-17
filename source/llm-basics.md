# How Large Language Models Work: Source Material

Audience: curious non-technical adults. No maths or coding assumed. Target length: 3–5 minutes of narration.

## Learning goals

By the end, viewers should understand:

1. An LLM is a model trained to predict the next piece of text.
2. Text is handled as tokens, not words or letters.
3. It learns patterns from a huge amount of text during training, and the result is a set of numbers (parameters).
4. It writes by predicting one token at a time, each time choosing from a list of likely next tokens.
5. Attention lets it use the whole context to decide what matters for the next token.
6. Why it can sound confident and still be wrong, and what that means for using it.

## 1. What an LLM is

A large language model (LLM) is a computer program trained on a huge amount of text to do one job: given some text, predict what comes next. Chat assistants are built on top of this ability. Everything they do, from answering questions to writing code, comes from repeatedly predicting the next bit of text.

## 2. Tokens

LLMs don't read text as letters or whole words. They split it into **tokens**: common words are usually one token, while longer or rarer words are split into several pieces. For example, "unbelievable" might become "un", "believ" and "able". Spaces and punctuation are often part of tokens too. In English, a token is roughly three-quarters of a word on average. Each token is turned into a list of numbers the model can work with.

## 3. Training

During training, the model is shown enormous amounts of text: books, websites, articles and code. Over and over, it is given the start of a passage and asked to predict the next token. When it guesses wrong, its internal settings are nudged slightly so the right answer becomes a little more likely next time. These settings are called **parameters**. Large models have billions of them.

After training on vast amounts of text, the parameters encode patterns of language: grammar, facts that appear often, styles of writing, and common ways of reasoning through problems. The model doesn't store the training text like a library. It stores patterns, as numbers.

Chat assistants usually get extra training afterwards, where people rate or demonstrate good answers, to make them more helpful, follow instructions and avoid harmful responses.

## 4. Generating text, one token at a time

When you send a message, the model reads all of it and produces a list of possible next tokens, each with a probability. For example, after "The cat sat on the", "mat" might be very likely, "sofa" fairly likely and "volcano" very unlikely. One token is picked, usually one of the most likely, sometimes with a little randomness so the writing doesn't sound robotic. That token is added to the text, and the whole process repeats for the next token, and the next, until the answer is complete.

This is why the same question can get slightly different answers each time.

## 5. Attention and context

To predict the next token well, the model needs to work out which earlier words matter. In "The trophy didn't fit in the suitcase because it was too big", "it" refers to the trophy. **Attention** is the mechanism that lets the model weigh every earlier token and focus on the ones most relevant to the next prediction. This is the key idea behind the **transformer**, the design almost all modern LLMs use.

The text the model can consider at once is called its **context window**. It includes your conversation so far. Anything outside the context window, the model can't see.

## 6. Confident but sometimes wrong

Because an LLM produces the most plausible-sounding next tokens, it can write fluent, confident text that is simply wrong, for example a made-up quote, statistic or reference. This is often called **hallucination**. The model has no built-in sense of whether something is true; it has learned what text usually looks like.

It also only knows what was in its training data, which stops at a cut-off date, unless it is given extra information in the conversation or connected to tools like search.

What this means for using one:

- Check important facts, figures and sources.
- Give it the information it needs in your message rather than relying on what it might know.
- Be clear and specific about what you want.

## Summary

An LLM turns text into tokens, uses patterns learned in training to predict the most likely next token, adds it, and repeats. Attention lets it use the whole context. That's what makes it so capable, and also why it can sound sure of something that isn't true.
