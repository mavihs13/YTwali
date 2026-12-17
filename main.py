
from chatSystem.transcript_loader import load_transcript
from chatSystem.text_splitter import split_text
from chatSystem.embaddingText import vector_store_transcript
from chatSystem.retriever import data_retriever
from chatSystem.generation import generate_answer

video_id = input("Enter YouTube Video ID: ")

# Step 1: Load transcript
result = load_transcript(video_id)

if result:

    transcript, language = result

    print(f"\nTranscript language: {language}")

    # Step 2: Split transcript
    chunks = split_text(transcript, 1000, 200)

    # Step 3: Create vector store
    vector_store = vector_store_transcript(chunks)

    # Step 4: Create retriever
    retriever = data_retriever(vector_store)

    print("\nVideo processed successfully!")
    print("You can now ask questions.")
    print("Type 'exit' to stop.\n")

    # Step 5: Ask multiple questions
    while True:

        query = input("\nAsk a question: ")

        if query.lower().strip() == "exit":
            print("Chat ended. Goodbye!")
            break

        if not query.strip():
            print("Please enter a question.")
            continue

        # Step 6: Retrieve relevant chunks
        relevant_docs = retriever.invoke(query)

        # Step 7: Create context
        context = "\n\n".join(
            doc.page_content for doc in relevant_docs
        )

        # Step 8: Generate answer
        answer = generate_answer(context, query)

        print(f"\nAnswer: {answer}")

else:
    print("Unable to process video.")
