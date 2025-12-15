import { useState } from 'react'

function App() {
  const [showModal, setShowModal] = useState(true)
  const [name, setName] = useState('')
  const [channel, setChannel] = useState('')
  const [submittedName, setSubmittedName] = useState('')
  const [submittedChannel, setSubmittedChannel] = useState('')

  const handleProceed = () => {
    if (name && channel) {
      setSubmittedName(name)
      setSubmittedChannel(channel)
      setShowModal(false)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-8 rounded-lg shadow-xl max-w-md w-full">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Enter Your Details</h2>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                placeholder="Enter your name"
              />
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Channel
              </label>
              <input
                type="text"
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                placeholder="Enter your channel"
              />
            </div>

            <button
              onClick={handleProceed}
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline w-full"
            >
              Proceed
            </button>
          </div>
        </div>
      )}

      {!showModal && (
        <div className="p-8">
          <p className="text-lg">Name: {submittedName}</p>
          <p className="text-lg">Channel: {submittedChannel}</p>
        </div>
      )}
    </div>
  )
}

export default App
